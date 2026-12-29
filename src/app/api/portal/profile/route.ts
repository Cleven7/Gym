import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { readStore, writeStore } from "@/lib/store";

const ProfileUpdateSchema = z.object({
  phone: z.string().min(8).max(20).optional(),
  emergencyName: z.string().min(2).max(100).optional(),
  emergencyPhone: z.string().min(8).max(20).optional(),
});

export async function PATCH(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = ProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid profile update" }, { status: 400 });
    }

    const store = readStore();
    const user = store.users.find((u) => u.id === session.userId);
    const member = store.members.find((m) => m.userId === session.userId);
    if (!user || !member) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    if (parsed.data.phone) user.phone = parsed.data.phone.trim();
    if (parsed.data.emergencyName) member.emergencyName = parsed.data.emergencyName.trim();
    if (parsed.data.emergencyPhone) member.emergencyPhone = parsed.data.emergencyPhone.trim();

    writeStore(store);
    return NextResponse.json({ ok: true, member });
  } catch {
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
