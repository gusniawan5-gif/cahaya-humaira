import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export const ADMIN_SESSION_COOKIE = "ch_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || "";
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function signPayload(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

export function isAdminPasswordConfigured(): boolean {
  return getAdminPassword().length > 0;
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = getAdminPassword();
  if (!configured || !candidate) return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(configured));
}

export function createAdminSessionToken(): string {
  const secret = getAdminPassword();
  if (!secret) {
    throw new Error("ADMIN_PASSWORD belum dikonfigurasi.");
  }
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${expiresAt}.${nonce}`;
  const signature = signPayload(payload, secret);
  return `${payload}.${signature}`;
}

export function verifyAdminSessionToken(token?: string | null): boolean {
  const secret = getAdminPassword();
  if (!secret || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expiresAtStr, nonce, signature] = parts;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now() || !nonce) {
    return false;
  }

  const expectedSig = signPayload(`${expiresAtStr}.${nonce}`, secret);
  const actualBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (actualBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function isAuthenticatedRequest(req?: NextRequest): boolean {
  if (req) {
    const token = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    return verifyAdminSessionToken(token);
  }
  try {
    const token = cookies().get(ADMIN_SESSION_COOKIE)?.value;
    return verifyAdminSessionToken(token);
  } catch {
    return false;
  }
}

export function requireAdminAuth(req: NextRequest): NextResponse | null {
  if (!isAdminPasswordConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: "ADMIN_PASSWORD belum dikonfigurasi di Environment Variables server.",
        missingVariables: ["ADMIN_PASSWORD"],
      },
      { status: 500 }
    );
  }

  if (!isAuthenticatedRequest(req)) {
    return NextResponse.json(
      {
        success: false,
        error: "Akses ditolak. Silakan login terlebih dahulu sebagai admin.",
      },
      { status: 401 }
    );
  }

  return null;
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
