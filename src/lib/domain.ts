import {
  appendAuditLog,
  type AttendanceAction,
  type AttendanceLogRecord,
  type GymStoreData,
  uid,
} from "./store";

export function isSameDayIST(isoA: string, isoB: string): boolean {
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(iso));
  return fmt(isoA) === fmt(isoB);
}

export function getMemberPresenceState(store: GymStoreData, memberId: string): "IN" | "OUT" {
  const latest = store.attendanceLogs.find((l) => l.memberId === memberId);
  if (!latest) return "OUT";
  return latest.action === "ENTRY" ? "IN" : "OUT";
}

export function getTodayAttendanceStats(store: GymStoreData, nowIso = new Date().toISOString()) {
  const todayLogs = store.attendanceLogs.filter((l) => isSameDayIST(l.timestamp, nowIso));
  const entriesToday = todayLogs.filter((l) => l.action === "ENTRY").length;
  const exitsToday = todayLogs.filter((l) => l.action === "EXIT").length;

  let currentlyIn = 0;
  let currentlyOut = 0;
  for (const m of store.members) {
    if (getMemberPresenceState(store, m.id) === "IN") {
      currentlyIn += 1;
    } else if (m.status === "ACTIVE") {
      currentlyOut += 1;
    }
  }

  return {
    entriesToday,
    exitsToday,
    currentlyIn,
    currentlyOut,
  };
}

export function recordAttendance(
  store: GymStoreData,
  params: {
    memberId: string;
    branchId: string;
    action: AttendanceAction;
    method: "QR_SCAN" | "MANUAL_DESK";
    recordedByStaffId?: string;
    recordedByName?: string;
    note?: string;
  }
): {
  log: AttendanceLogRecord;
  memberName: string;
  memberCode: string;
  presence: "IN" | "OUT";
} {
  const member = store.members.find((m) => m.id === params.memberId);
  if (!member) {
    throw new Error("Member not found");
  }
  if (member.status !== "ACTIVE" && params.method === "QR_SCAN") {
    throw new Error(`Your membership is currently ${member.status}. Please check with the front desk.`);
  }

  const user = store.users.find((u) => u.id === member.userId);
  const log: AttendanceLogRecord = {
    id: uid("att"),
    memberId: member.id,
    branchId: params.branchId,
    action: params.action,
    method: params.method,
    recordedByStaffId: params.recordedByStaffId ?? null,
    note: params.note ?? null,
    timestamp: new Date().toISOString(),
  };

  store.attendanceLogs.unshift(log);

  if (params.method === "MANUAL_DESK" && params.recordedByStaffId) {
    appendAuditLog(store, {
      actorUserId: params.recordedByStaffId,
      actorName: params.recordedByName ?? "Staff",
      action: `DESK_MANUAL_${params.action}`,
      entityType: "MemberProfile",
      entityId: member.id,
      diff: { memberCode: member.memberCode, note: params.note ?? null },
    });
  }

  return {
    log,
    memberName: user?.fullName ?? "Member",
    memberCode: member.memberCode,
    presence: params.action === "ENTRY" ? "IN" : "OUT",
  };
}
