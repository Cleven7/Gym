import crypto from "node:crypto";

const KIOSK_WINDOW_SECONDS = 120;

function getQrSecret(): string {
  return process.env.QR_HMAC_SECRET || "dev-gym-qr-hmac-secret-change-in-production-32b";
}

export interface KioskQrResult {
  token: string;
  expiresInSeconds: number;
  epochWindow: number;
}

/**
 * Generates a rotating Front-Desk Kiosk QR token that clients scan to log Entry or Exit.
 * Format: PFK1.<branchId>.<epochWindow>.<hmac>
 */
export function generateKioskQrToken(branchId: string, nowMs = Date.now()): KioskQrResult {
  const nowSec = Math.floor(nowMs / 1000);
  const epochWindow = Math.floor(nowSec / KIOSK_WINDOW_SECONDS);
  const expiresInSeconds = KIOSK_WINDOW_SECONDS - (nowSec % KIOSK_WINDOW_SECONDS);
  const body = `PFK1.${branchId}.${epochWindow}`;
  const hmac = crypto.createHmac("sha256", getQrSecret()).update(body).digest("base64url").slice(0, 16);
  return {
    token: `${body}.${hmac}`,
    expiresInSeconds,
    epochWindow,
  };
}

export type KioskVerifyResult =
  | { valid: true; branchId: string; epochWindow: number }
  | { valid: false; reason: string };

export function verifyKioskQrToken(token: string, nowMs = Date.now()): KioskVerifyResult {
  const parts = token.trim().split(".");
  if (parts.length !== 4 || parts[0] !== "PFK1") {
    return { valid: false, reason: "Invalid front-desk QR code" };
  }

  const [, branchId, epochStr, providedHmac] = parts;
  const epochWindow = Number(epochStr);
  if (!branchId || !Number.isInteger(epochWindow)) {
    return { valid: false, reason: "Malformed front-desk QR code" };
  }

  const body = `PFK1.${branchId}.${epochWindow}`;
  const expectedHmac = crypto
    .createHmac("sha256", getQrSecret())
    .update(body)
    .digest("base64url")
    .slice(0, 16);

  const a = Buffer.from(providedHmac);
  const b = Buffer.from(expectedHmac);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: "Invalid QR signature" };
  }

  const currentEpoch = Math.floor(nowMs / 1000 / KIOSK_WINDOW_SECONDS);
  if (Math.abs(currentEpoch - epochWindow) > 1) {
    return { valid: false, reason: "Front-desk QR code expired. Please scan the current screen." };
  }

  return { valid: true, branchId, epochWindow };
}
