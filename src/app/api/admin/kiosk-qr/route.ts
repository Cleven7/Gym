import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { ADMIN_CHECKIN_ROLES, getSessionUser } from "@/lib/auth";
import { generateKioskQrToken } from "@/lib/qr";
import { readStore } from "@/lib/store";

export async function GET(req: Request) {
  const session = await getSessionUser();
  if (!session || !ADMIN_CHECKIN_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const store = readStore();
  const branch = store.branches[0];
  const kiosk = generateKioskQrToken(branch.id);

  const origin = new URL(req.url).origin;
  const scanUrl = `${origin}/scan?kiosk=${encodeURIComponent(kiosk.token)}`;

  const qrDataUrl = await QRCode.toDataURL(scanUrl, {
    width: 320,
    margin: 2,
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  return NextResponse.json({
    branchName: branch.name,
    kioskToken: kiosk.token,
    scanUrl,
    expiresInSeconds: kiosk.expiresInSeconds,
    qrDataUrl,
  });
}
