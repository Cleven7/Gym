import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_CHECKIN_ROLES, getSessionUser } from "@/lib/auth";
import { appendAuditLog, readStore, writeStore } from "@/lib/store";

const LeadUpdateSchema = z.object({
  leadId: z.string().min(1),
  stage: z.enum(["NEW", "CONTACTED", "TRIAL_BOOKED", "CONVERTED", "LOST"]),
  notes: z.string().max(500).optional(),
});

export async function PATCH(req: Request) {
  const session = await getSessionUser();
  if (!session || !ADMIN_CHECKIN_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = LeadUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid lead update" }, { status: 400 });
    }

    const store = readStore();
    const lead = store.leads.find((l) => l.id === parsed.data.leadId);
    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const prevStage = lead.stage;
    lead.stage = parsed.data.stage;
    if (parsed.data.notes !== undefined) {
      lead.notes = parsed.data.notes;
    }

    appendAuditLog(store, {
      actorUserId: session.userId,
      actorName: session.fullName,
      action: "LEAD_STAGE_UPDATED",
      entityType: "Lead",
      entityId: lead.id,
      diff: { from: prevStage, to: lead.stage },
    });
    writeStore(store);

    return NextResponse.json({ lead });
  } catch {
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}
