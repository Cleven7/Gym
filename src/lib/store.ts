import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import type { UserRole } from "./auth";
import { sha256 } from "./format";

export type MemberStatus = "ACTIVE" | "FROZEN" | "INACTIVE";
export type AttendanceAction = "ENTRY" | "EXIT";
export type LeadStage = "NEW" | "CONTACTED" | "TRIAL_BOOKED" | "CONVERTED" | "LOST";

export interface BranchRecord {
  id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  timezone: string;
  isActive: boolean;
}

export interface UserRecord {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  passwordHash: string;
  role: UserRole;
  marketingOptIn: boolean;
  createdAt: string;
}

export interface MemberProfileRecord {
  id: string;
  userId: string;
  homeBranchId: string;
  memberCode: string;
  dob: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
  notes: string | null;
  status: MemberStatus;
  createdAt: string;
}

export interface WaiverVersionRecord {
  id: string;
  templateName: string;
  versionNumber: number;
  bodyMarkdown: string;
  contentSha256: string;
  publishedAt: string;
}

export interface WaiverSignatureRecord {
  id: string;
  memberId: string;
  waiverVersionId: string;
  guardianName: string | null;
  parqFlagged: boolean;
  signatureType: "TYPED";
  signatureDataUrl: string;
  ipAddress: string;
  userAgent: string;
  signedAt: string;
}

export interface AttendanceLogRecord {
  id: string;
  memberId: string;
  branchId: string;
  action: AttendanceAction;
  method: "QR_SCAN" | "MANUAL_DESK";
  recordedByStaffId: string | null;
  note: string | null;
  timestamp: string;
}

export interface LeadRecord {
  id: string;
  branchId: string;
  fullName: string;
  email: string;
  phone: string;
  source: string;
  stage: LeadStage;
  notes: string;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorUserId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  diff: Record<string, unknown> | null;
  ipAddress: string;
  createdAt: string;
}

export interface GymStoreData {
  branches: BranchRecord[];
  users: UserRecord[];
  members: MemberProfileRecord[];
  waiverVersions: WaiverVersionRecord[];
  waiverSignatures: WaiverSignatureRecord[];
  attendanceLogs: AttendanceLogRecord[];
  leads: LeadRecord[];
  auditLogs: AuditLogRecord[];
}

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "pulseforge-data")
  : path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "gym-store-v3.json");

function buildInitialSeed(): GymStoreData {
  const now = new Date();
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();

  const ownerHash = bcrypt.hashSync("Admin@123", 10);
  const memberHash = bcrypt.hashSync("Member@123", 10);

  const branchId = "br_indiranagar_01";
  const ownerId = "usr_owner_01";
  const deskId = "usr_desk_01";

  const m1UserId = "usr_mem_01";
  const m2UserId = "usr_mem_02";
  const m3UserId = "usr_mem_03";
  const m4UserId = "usr_mem_04";

  const waiverBody = `PulseForge Athletic Club — Liability Waiver & PAR-Q Declaration

1. Assumption of Risk: I understand that strength training and physical exercise involve inherent physical risks. I voluntarily participate at my own risk.
2. Medical Readiness (PAR-Q): I confirm I have no undisclosed cardiac, respiratory, or musculoskeletal conditions that prevent safe physical exertion, or I have obtained physician clearance.
3. Facility & Conduct: I agree to follow safety instructions, re-rack weights, and scan the front-desk QR code upon every entry and exit.`;

  const waiverId = "wav_v1";

  return {
    branches: [
      {
        id: branchId,
        name: "PulseForge Athletic Club — Indiranagar",
        slug: "indiranagar-flagship",
        address: "100 Feet Road, HAL 2nd Stage, Indiranagar",
        city: "Bengaluru",
        timezone: "Asia/Kolkata",
        isActive: true,
      },
    ],
    users: [
      {
        id: ownerId,
        email: "owner@pulseforge.in",
        phone: "+91 98450 11001",
        fullName: "Vikram Mehta",
        passwordHash: ownerHash,
        role: "OWNER",
        marketingOptIn: false,
        createdAt: daysFromNow(-120),
      },
      {
        id: deskId,
        email: "desk@pulseforge.in",
        phone: "+91 98450 11002",
        fullName: "Ananya Rao",
        passwordHash: ownerHash,
        role: "FRONT_DESK",
        marketingOptIn: false,
        createdAt: daysFromNow(-90),
      },
      {
        id: m1UserId,
        email: "rohan.sharma@example.in",
        phone: "+91 99001 22334",
        fullName: "Rohan Sharma",
        passwordHash: memberHash,
        role: "MEMBER",
        marketingOptIn: true,
        createdAt: daysFromNow(-45),
      },
      {
        id: m2UserId,
        email: "kavya.menon@example.in",
        phone: "+91 99001 22339",
        fullName: "Kavya Menon",
        passwordHash: memberHash,
        role: "MEMBER",
        marketingOptIn: true,
        createdAt: daysFromNow(-30),
      },
      {
        id: m3UserId,
        email: "siddharth.iyer@example.in",
        phone: "+91 99001 22340",
        fullName: "Siddharth Iyer",
        passwordHash: memberHash,
        role: "MEMBER",
        marketingOptIn: false,
        createdAt: daysFromNow(-60),
      },
      {
        id: m4UserId,
        email: "tara.desai@example.in",
        phone: "+91 99001 22341",
        fullName: "Tara Desai",
        passwordHash: memberHash,
        role: "MEMBER",
        marketingOptIn: true,
        createdAt: daysFromNow(-20),
      },
    ],
    members: [
      {
        id: "mem_01",
        userId: m1UserId,
        homeBranchId: branchId,
        memberCode: "PF-1001",
        dob: "1995-06-14",
        emergencyName: "Priya Sharma",
        emergencyPhone: "+91 99001 22335",
        notes: "Morning regular.",
        status: "ACTIVE",
        createdAt: daysFromNow(-45),
      },
      {
        id: "mem_02",
        userId: m2UserId,
        homeBranchId: branchId,
        memberCode: "PF-1002",
        dob: "1997-11-02",
        emergencyName: "Ramesh Menon",
        emergencyPhone: "+91 99001 22349",
        notes: null,
        status: "ACTIVE",
        createdAt: daysFromNow(-30),
      },
      {
        id: "mem_03",
        userId: m3UserId,
        homeBranchId: branchId,
        memberCode: "PF-1003",
        dob: "1991-03-22",
        emergencyName: "Lakshmi Iyer",
        emergencyPhone: "+91 99001 22350",
        notes: null,
        status: "ACTIVE",
        createdAt: daysFromNow(-60),
      },
      {
        id: "mem_04",
        userId: m4UserId,
        homeBranchId: branchId,
        memberCode: "PF-1004",
        dob: "1999-08-19",
        emergencyName: "Nikhil Desai",
        emergencyPhone: "+91 99001 22351",
        notes: "Travelling this week.",
        status: "FROZEN",
        createdAt: daysFromNow(-20),
      },
    ],
    waiverVersions: [
      {
        id: waiverId,
        templateName: "Standard Membership Liability Waiver & PAR-Q",
        versionNumber: 1,
        bodyMarkdown: waiverBody,
        contentSha256: sha256(waiverBody),
        publishedAt: daysFromNow(-120),
      },
    ],
    waiverSignatures: [
      {
        id: "wsig_01",
        memberId: "mem_01",
        waiverVersionId: waiverId,
        guardianName: null,
        parqFlagged: false,
        signatureType: "TYPED",
        signatureDataUrl: "Rohan Sharma",
        ipAddress: "103.21.58.12",
        userAgent: "Mozilla/5.0",
        signedAt: daysFromNow(-45),
      },
      {
        id: "wsig_02",
        memberId: "mem_02",
        waiverVersionId: waiverId,
        guardianName: null,
        parqFlagged: false,
        signatureType: "TYPED",
        signatureDataUrl: "Kavya Menon",
        ipAddress: "103.21.58.44",
        userAgent: "Mozilla/5.0",
        signedAt: daysFromNow(-30),
      },
    ],
    attendanceLogs: [
      {
        id: "att_03",
        memberId: "mem_03",
        branchId,
        action: "ENTRY",
        method: "QR_SCAN",
        recordedByStaffId: null,
        note: null,
        timestamp: hoursAgo(0.5),
      },
      {
        id: "att_02",
        memberId: "mem_02",
        branchId,
        action: "ENTRY",
        method: "QR_SCAN",
        recordedByStaffId: null,
        note: null,
        timestamp: hoursAgo(1),
      },
      {
        id: "att_01_out",
        memberId: "mem_01",
        branchId,
        action: "EXIT",
        method: "QR_SCAN",
        recordedByStaffId: null,
        note: null,
        timestamp: hoursAgo(1.5),
      },
      {
        id: "att_01_in",
        memberId: "mem_01",
        branchId,
        action: "ENTRY",
        method: "QR_SCAN",
        recordedByStaffId: null,
        note: null,
        timestamp: hoursAgo(3),
      },
    ],
    leads: [
      {
        id: "lead_01",
        branchId,
        fullName: "Devika Nair",
        email: "devika.n@example.in",
        phone: "+91 98801 44551",
        source: "WEBSITE",
        stage: "TRIAL_BOOKED",
        notes: "Interested in morning gym visit.",
        createdAt: daysFromNow(-2),
      },
      {
        id: "lead_02",
        branchId,
        fullName: "Karthik Reddy",
        email: "karthik.r@example.in",
        phone: "+91 98801 44552",
        source: "INSTAGRAM",
        stage: "NEW",
        notes: "Requested club tour.",
        createdAt: daysFromNow(-1),
      },
    ],
    auditLogs: [
      {
        id: "aud_01",
        actorUserId: ownerId,
        actorName: "Vikram Mehta",
        action: "WAIVER_PUBLISHED",
        entityType: "WaiverVersion",
        entityId: waiverId,
        diff: { versionNumber: 1 },
        ipAddress: "127.0.0.1",
        createdAt: daysFromNow(-120),
      },
    ],
  };
}

export function readStore(): GymStoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = buildInitialSeed();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, "utf8");
  return JSON.parse(raw) as GymStoreData;
}

export function writeStore(data: GymStoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

export function uid(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

export function nextMemberCode(store: GymStoreData): string {
  const maxNum = store.members.reduce((max, m) => {
    const n = Number(m.memberCode.replace("PF-", ""));
    return Number.isFinite(n) && n > max ? n : max;
  }, 1000);
  return `PF-${maxNum + 1}`;
}

export function appendAuditLog(
  store: GymStoreData,
  params: {
    actorUserId: string;
    actorName: string;
    action: string;
    entityType: string;
    entityId: string;
    diff?: Record<string, unknown> | null;
    ipAddress?: string;
  }
) {
  store.auditLogs.unshift({
    id: uid("aud"),
    actorUserId: params.actorUserId,
    actorName: params.actorName,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    diff: params.diff ?? null,
    ipAddress: params.ipAddress ?? "127.0.0.1",
    createdAt: new Date().toISOString(),
  });
}

export function getLatestWaiverVersion(store: GymStoreData): WaiverVersionRecord {
  return [...store.waiverVersions].sort((a, b) => b.versionNumber - a.versionNumber)[0];
}
