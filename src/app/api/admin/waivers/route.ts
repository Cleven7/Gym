import { NextResponse } from "next/server";
import { z } from "zod";
import { BILLING_ADMIN_ROLES, getSessionUser } from "@/lib/auth";
import { sha256 } from "@/lib/format";
import { appendAuditLog, getLatestWaiverVersion, readStore, uid, writeStore } from "@/lib/store";

const WaiverSchema = z.object({
  bodyMarkdown: z.string().min(40).max(10000),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !BILLING_ADMIN_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = WaiverSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Waiver text is too short or invalid" }, { status: 400 });
    }

    const store = readStore();
    const latest = getLatestWaiverVersion(store);
    const nextVer = latest.versionNumber + 1;
    const newWaiver = {
      id: uid("wav"),
      templateName: latest.templateName,
      versionNumber: nextVer,
      bodyMarkdown: parsed.data.bodyMarkdown.trim(),
      contentSha256: sha256(parsed.data.bodyMarkdown.trim()),
      publishedAt: new Date().toISOString(),
    };

    store.waiverVersions.push(newWaiver);
    appendAuditLog(store, {
      actorUserId: session.userId,
      actorName: session.fullName,
      action: "WAIVER_PUBLISHED",
      entityType: "WaiverVersion",
      entityId: newWaiver.id,
      diff: { versionNumber: nextVer, contentSha256: newWaiver.contentSha256 },
    });
    writeStore(store);

    return NextResponse.json({ waiver: newWaiver }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to publish waiver" }, { status: 500 });
  }
}
