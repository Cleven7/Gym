import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_CHECKIN_ROLES, getSessionUser, hashPassword } from "@/lib/auth";
import { appendAuditLog, nextMemberCode, readStore, uid, writeStore } from "@/lib/store";

const CreateClientSchema = z.object({
  action: z.literal("CREATE_CLIENT"),
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  emergencyName: z.string().optional(),
  emergencyPhone: z.string().optional(),
  notes: z.string().optional(),
});

const UpdateClientSchema = z.object({
  action: z.literal("UPDATE_CLIENT"),
  memberId: z.string().min(1),
  fullName: z.string().min(2).optional(),
  phone: z.string().min(8).optional(),
  status: z.enum(["ACTIVE", "FROZEN", "INACTIVE"]).optional(),
  emergencyName: z.string().optional(),
  emergencyPhone: z.string().optional(),
  notes: z.string().optional(),
});

const ClientActionSchema = z.discriminatedUnion("action", [CreateClientSchema, UpdateClientSchema]);

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !ADMIN_CHECKIN_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = ClientActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid client payload" }, { status: 400 });
    }

    const store = readStore();
    const data = parsed.data;

    if (data.action === "CREATE_CLIENT") {
      const emailLower = data.email.trim().toLowerCase();
      if (store.users.some((u) => u.email.toLowerCase() === emailLower)) {
        return NextResponse.json({ error: "Email already exists" }, { status: 409 });
      }

      const now = new Date();
      const userId = uid("usr");
      const memberId = uid("mem");
      const memberCode = nextMemberCode(store);

      store.users.push({
        id: userId,
        email: emailLower,
        phone: data.phone.trim(),
        fullName: data.fullName.trim(),
        passwordHash: await hashPassword("Member@123"),
        role: "MEMBER",
        marketingOptIn: false,
        createdAt: now.toISOString(),
      });

      store.members.push({
        id: memberId,
        userId,
        homeBranchId: store.branches[0].id,
        memberCode,
        dob: null,
        emergencyName: data.emergencyName?.trim() || null,
        emergencyPhone: data.emergencyPhone?.trim() || null,
        notes: data.notes?.trim() || null,
        status: "ACTIVE",
        createdAt: now.toISOString(),
      });

      appendAuditLog(store, {
        actorUserId: session.userId,
        actorName: session.fullName,
        action: "CLIENT_CREATED_BY_DESK",
        entityType: "MemberProfile",
        entityId: memberId,
        diff: { memberCode },
      });

      writeStore(store);
      return NextResponse.json({ memberId, memberCode }, { status: 201 });
    }

    const targetMemberId = data.memberId;
    const member = store.members.find((m) => m.id === targetMemberId);
    if (!member) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }
    const user = store.users.find((u) => u.id === member.userId);
    if (user) {
      if (data.fullName) user.fullName = data.fullName.trim();
      if (data.phone) user.phone = data.phone.trim();
    }
    if (data.status) member.status = data.status;
    if (data.emergencyName !== undefined) member.emergencyName = data.emergencyName.trim() || null;
    if (data.emergencyPhone !== undefined) member.emergencyPhone = data.emergencyPhone.trim() || null;
    if (data.notes !== undefined) member.notes = data.notes.trim() || null;

    appendAuditLog(store, {
      actorUserId: session.userId,
      actorName: session.fullName,
      action: "CLIENT_DETAILS_UPDATED",
      entityType: "MemberProfile",
      entityId: member.id,
      diff: { status: member.status },
    });

    writeStore(store);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to update client" }, { status: 500 });
  }
}
