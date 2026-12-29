import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getMemberPresenceState } from "@/lib/domain";
import { readStore } from "@/lib/store";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const store = readStore();
  const user = store.users.find((u) => u.id === session.userId);
  const member = store.members.find((m) => m.userId === session.userId);

  if (!user || !member) {
    return NextResponse.json({ error: "Member profile not found" }, { status: 404 });
  }

  const branch = store.branches.find((b) => b.id === member.homeBranchId);
  const presence = getMemberPresenceState(store, member.id);
  const attendanceLogs = store.attendanceLogs.filter((l) => l.memberId === member.id).slice(0, 25);
  const waiverSignatures = store.waiverSignatures.filter((w) => w.memberId === member.id);

  return NextResponse.json({
    user: { id: user.id, email: user.email, fullName: user.fullName, phone: user.phone, role: user.role },
    member,
    branch,
    presence,
    attendanceLogs,
    waiverSigned: waiverSignatures.length > 0,
  });
}
