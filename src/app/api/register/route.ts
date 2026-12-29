import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import {
  getLatestWaiverVersion,
  nextMemberCode,
  readStore,
  uid,
  writeStore,
} from "@/lib/store";

const RegisterSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  password: z.string().min(6).max(100),
  dob: z.string().optional(),
  emergencyName: z.string().min(2).max(100),
  emergencyPhone: z.string().min(8).max(20),
  marketingOptIn: z.boolean().default(false),
  waiverAccepted: z.literal(true),
  signatureText: z.string().min(2).max(120),
  guardianName: z.string().optional(),
  parqFlagged: z.boolean().default(false),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required registration and waiver fields", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = readStore();
    const emailLower = parsed.data.email.trim().toLowerCase();
    if (store.users.some((u) => u.email.toLowerCase() === emailLower)) {
      return NextResponse.json({ error: "An account with this email already exists. Please sign in." }, { status: 409 });
    }

    if (parsed.data.dob) {
      const dobDate = new Date(parsed.data.dob);
      const age = (Date.now() - dobDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
      if (age < 18 && (!parsed.data.guardianName || parsed.data.guardianName.trim().length < 2)) {
        return NextResponse.json(
          { error: "Parent or legal guardian name is required for members under 18" },
          { status: 400 }
        );
      }
    }

    const now = new Date();
    const userId = uid("usr");
    const memberId = uid("mem");
    const branchId = store.branches[0].id;
    const waiverVersion = getLatestWaiverVersion(store);
    const passwordHash = await hashPassword(parsed.data.password);

    store.users.push({
      id: userId,
      email: emailLower,
      phone: parsed.data.phone.trim(),
      fullName: parsed.data.fullName.trim(),
      passwordHash,
      role: "MEMBER",
      marketingOptIn: parsed.data.marketingOptIn,
      createdAt: now.toISOString(),
    });

    const memberCode = nextMemberCode(store);
    store.members.push({
      id: memberId,
      userId,
      homeBranchId: branchId,
      memberCode,
      dob: parsed.data.dob ?? null,
      emergencyName: parsed.data.emergencyName.trim(),
      emergencyPhone: parsed.data.emergencyPhone.trim(),
      notes: null,
      status: "ACTIVE",
      createdAt: now.toISOString(),
    });

    const ipAddress = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
    const userAgent = req.headers.get("user-agent") ?? "WebBrowser";

    store.waiverSignatures.push({
      id: uid("wsig"),
      memberId,
      waiverVersionId: waiverVersion.id,
      guardianName: parsed.data.guardianName?.trim() || null,
      parqFlagged: parsed.data.parqFlagged,
      signatureType: "TYPED",
      signatureDataUrl: parsed.data.signatureText.trim(),
      ipAddress,
      userAgent,
      signedAt: now.toISOString(),
    });

    writeStore(store);

    await setSessionCookie({
      userId,
      email: emailLower,
      fullName: parsed.data.fullName.trim(),
      role: "MEMBER",
    });

    return NextResponse.json({ memberId, memberCode }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
