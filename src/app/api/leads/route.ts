import { NextResponse } from "next/server";
import { z } from "zod";
import { readStore, uid, writeStore } from "@/lib/store";

const LeadSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  notes: z.string().max(500).optional(),
  source: z.string().max(40).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = LeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid lead details", details: parsed.error.flatten() }, { status: 400 });
    }

    const store = readStore();
    const branchId = store.branches[0].id;
    const lead = {
      id: uid("lead"),
      branchId,
      fullName: parsed.data.fullName.trim(),
      email: parsed.data.email.trim().toLowerCase(),
      phone: parsed.data.phone.trim(),
      source: parsed.data.source ?? "WEBSITE",
      stage: "NEW" as const,
      notes: parsed.data.notes?.trim() ?? "Requested free trial / tour",
      convertedMemberId: null,
      createdAt: new Date().toISOString(),
    };

    store.leads.unshift(lead);
    writeStore(store);

    return NextResponse.json({ lead }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500 });
  }
}
