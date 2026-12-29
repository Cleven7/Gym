import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getMemberPresenceState, recordAttendance } from "@/lib/domain";
import { verifyKioskQrToken } from "@/lib/qr";
import { readStore, writeStore } from "@/lib/store";

export async function GET(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const kioskToken = searchParams.get("kiosk") ?? "";
  const verified = verifyKioskQrToken(kioskToken);

  const store = readStore();
  const member = store.members.find((m) => m.userId === session.userId);
  if (!member) {
    return NextResponse.json({ error: "Member profile not found" }, { status: 404 });
  }

  const branch = store.branches.find((b) => b.id === member.homeBranchId);
  const presence = getMemberPresenceState(store, member.id);
  const lastLog = store.attendanceLogs.find((l) => l.memberId === member.id) ?? null;

  return NextResponse.json({
    kioskValid: verified.valid,
    kioskError: verified.valid ? null : verified.reason,
    memberName: session.fullName,
    memberCode: member.memberCode,
    memberStatus: member.status,
    branchName: branch?.name ?? "PulseForge Gym",
    presence,
    lastLog,
  });
}

const AttendanceSchema = z.object({
  kioskToken: z.string().min(5),
  action: z.enum(["ENTRY", "EXIT"]),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = AttendanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid attendance request" }, { status: 400 });
    }

    const verified = verifyKioskQrToken(parsed.data.kioskToken);
    if (!verified.valid) {
      return NextResponse.json({ error: verified.reason }, { status: 400 });
    }

    const store = readStore();
    const member = store.members.find((m) => m.userId === session.userId);
    if (!member) {
      return NextResponse.json({ error: "Member profile not found" }, { status: 404 });
    }

    const outcome = recordAttendance(store, {
      memberId: member.id,
      branchId: verified.branchId,
      action: parsed.data.action,
      method: "QR_SCAN",
    });

    writeStore(store);
    return NextResponse.json(outcome, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not record entry/exit" },
      { status: 400 }
    );
  }
}
