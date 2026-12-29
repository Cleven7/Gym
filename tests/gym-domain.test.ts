import { describe, expect, it } from "vitest";
import {
  getMemberPresenceState,
  getTodayAttendanceStats,
  recordAttendance,
} from "../src/lib/domain";
import { generateKioskQrToken, verifyKioskQrToken } from "../src/lib/qr";
import type { GymStoreData } from "../src/lib/store";

function createTestStore(): GymStoreData {
  const now = new Date().toISOString();
  return {
    branches: [
      { id: "br_1", name: "Test Gym", slug: "test", address: "123 St", city: "BLR", timezone: "Asia/Kolkata", isActive: true },
    ],
    users: [
      { id: "u1", email: "m1@test.in", phone: "9999999991", fullName: "Member One", passwordHash: "x", role: "MEMBER", marketingOptIn: false, createdAt: now },
      { id: "u2", email: "m2@test.in", phone: "9999999992", fullName: "Member Two", passwordHash: "x", role: "MEMBER", marketingOptIn: false, createdAt: now },
      { id: "u3", email: "s1@test.in", phone: "9999999993", fullName: "Staff One", passwordHash: "x", role: "FRONT_DESK", marketingOptIn: false, createdAt: now },
    ],
    members: [
      { id: "mem_1", userId: "u1", homeBranchId: "br_1", memberCode: "PF-2001", dob: null, emergencyName: null, emergencyPhone: null, notes: null, status: "ACTIVE", createdAt: now },
      { id: "mem_2", userId: "u2", homeBranchId: "br_1", memberCode: "PF-2002", dob: null, emergencyName: null, emergencyPhone: null, notes: null, status: "ACTIVE", createdAt: now },
    ],
    waiverVersions: [],
    waiverSignatures: [],
    attendanceLogs: [],
    leads: [],
    auditLogs: [],
  };
}

describe("PulseForge Front-Desk QR & Entry/Exit Logic", () => {
  it("generates and verifies front-desk kiosk QR tokens and rejects expired tokens", () => {
    const now = Date.now();
    const qr = generateKioskQrToken("br_1", now);
    const verified = verifyKioskQrToken(qr.token, now);
    expect(verified).toEqual({ valid: true, branchId: "br_1", epochWindow: qr.epochWindow });

    const expired = verifyKioskQrToken(qr.token, now + 300_000);
    expect(expired.valid).toBe(false);
  });

  it("tracks client ENTRY and EXIT timestamps and computes live In/Out/Entries Today stats", () => {
    const store = createTestStore();

    expect(getTodayAttendanceStats(store)).toEqual({
      entriesToday: 0,
      exitsToday: 0,
      currentlyIn: 0,
      currentlyOut: 2,
    });

    const entry1 = recordAttendance(store, {
      memberId: "mem_1",
      branchId: "br_1",
      action: "ENTRY",
      method: "QR_SCAN",
    });
    expect(entry1.presence).toBe("IN");
    expect(getMemberPresenceState(store, "mem_1")).toBe("IN");

    recordAttendance(store, {
      memberId: "mem_2",
      branchId: "br_1",
      action: "ENTRY",
      method: "QR_SCAN",
    });

    expect(getTodayAttendanceStats(store)).toEqual({
      entriesToday: 2,
      exitsToday: 0,
      currentlyIn: 2,
      currentlyOut: 0,
    });

    const exit1 = recordAttendance(store, {
      memberId: "mem_1",
      branchId: "br_1",
      action: "EXIT",
      method: "QR_SCAN",
    });
    expect(exit1.presence).toBe("OUT");

    expect(getTodayAttendanceStats(store)).toEqual({
      entriesToday: 2,
      exitsToday: 1,
      currentlyIn: 1,
      currentlyOut: 1,
    });
  });

  it("records manual desk entry/exit into audit logs", () => {
    const store = createTestStore();
    recordAttendance(store, {
      memberId: "mem_1",
      branchId: "br_1",
      action: "ENTRY",
      method: "MANUAL_DESK",
      recordedByStaffId: "u3",
      recordedByName: "Staff One",
      note: "Phone dead",
    });
    expect(store.auditLogs[0].action).toBe("DESK_MANUAL_ENTRY");
  });
});
