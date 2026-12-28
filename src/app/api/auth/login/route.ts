import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  getSessionCookieOptions,
  isAdminPasswordConfigured,
  verifyAdminPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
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

    const body = await req.json();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        {
          success: false,
          error: "Kata sandi admin salah.",
        },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    const res = NextResponse.json({ success: true });
    res.cookies.set(ADMIN_SESSION_COOKIE, token, getSessionCookieOptions());
    return res;
  } catch {
    return NextResponse.json(
      { success: false, error: "Permintaan login tidak valid." },
      { status: 400 }
    );
  }
}
