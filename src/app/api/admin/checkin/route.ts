import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_CHECKIN_ROLES, getSessionUser } from "@/lib/auth";
import { recordAttendance } from "@/lib/domain";
import { readStore, writeStore } from "@/lib/store";

const ManualAttendanceSchema = z.object({
  memberCode: z.string().min(2),
  action: z.enum(["ENTRY", "EXIT"]),
  note: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !ADMIN_CHECKIN_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = ManualAttendanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid manual entry/exit payload" }, { status: 400 });
    }

    const store = readStore();
    const member = store.members.find(
      (m) => m.memberCode.toLowerCase() === parsed.data.memberCode.trim().toLowerCase()
    );
    if (!member) {
      return NextResponse.json({ error: `Member ${parsed.data.memberCode} not found` }, { status: 404 });
    }

    const outcome = recordAttendance(store, {
      memberId: member.id,
      branchId: store.branches[0].id,
      action: parsed.data.action,
      method: "MANUAL_DESK",
      recordedByStaffId: session.userId,
      recordedByName: session.fullName,
      note: parsed.data.note?.trim() || "Recorded at front desk",
    });

    writeStore(store);
    return NextResponse.json(outcome, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to record attendance" },
      { status: 400 }
    );
  }
}
