import { NextResponse } from "next/server";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { getMemberPresenceState, getTodayAttendanceStats } from "@/lib/domain";
import { getLatestWaiverVersion, readStore } from "@/lib/store";

export async function GET() {
  const session = await getSessionUser();
  if (!session || !isStaffRole(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const store = readStore();
  const stats = getTodayAttendanceStats(store);
  const activeMembers = store.members.filter((m) => m.status === "ACTIVE").length;

  const members = store.members.map((m) => {
    const user = store.users.find((u) => u.id === m.userId);
    const presence = getMemberPresenceState(store, m.id);
    const lastLog = store.attendanceLogs.find((l) => l.memberId === m.id) ?? null;
    const waiverSigned = store.waiverSignatures.some((w) => w.memberId === m.id);

    return {
      ...m,
      fullName: user?.fullName ?? "Client",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      presence,
      lastTimestamp: lastLog?.timestamp ?? null,
      lastAction: lastLog?.action ?? null,
      waiverSigned,
    };
  });

  const attendanceLogs = store.attendanceLogs.slice(0, 80).map((l) => {
    const m = store.members.find((mem) => mem.id === l.memberId);
    const u = m ? store.users.find((usr) => usr.id === m.userId) : null;
    const presence = m ? getMemberPresenceState(store, m.id) : "OUT";
    return {
      ...l,
      memberCode: m?.memberCode ?? "",
      memberName: u?.fullName ?? "Client",
      currentPresence: presence,
    };
  });

  return NextResponse.json({
    role: session.role,
    stats: {
      ...stats,
      activeMembers,
      totalMembers: store.members.length,
      openLeads: store.leads.filter((l) => l.stage !== "CONVERTED" && l.stage !== "LOST").length,
    },
    members,
    attendanceLogs,
    leads: store.leads,
    latestWaiver: getLatestWaiverVersion(store),
    auditLogs: store.auditLogs.slice(0, 40),
  });
}
