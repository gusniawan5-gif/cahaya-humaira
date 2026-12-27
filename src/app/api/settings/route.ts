import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { resolveGeminiApiKey } from "@/lib/env";

const ENV_LOCAL_PATH = path.join(process.cwd(), ".env.local");

// Helper to mask secret tokens safely
function maskSecret(val: string | undefined): string {
  if (!val || typeof val !== "string" || val.trim().length === 0) return "";
  const trimmed = val.trim();
  if (trimmed.length <= 8) return "••••••••";
  const start = trimmed.slice(0, 4);
  const end = trimmed.slice(-4);
  return `${start}••••••••${end}`;
}

// Helper to mask client ID or account IDs
function maskId(val: string | undefined): string {
  if (!val || typeof val !== "string" || val.trim().length === 0) return "";
  const trimmed = val.trim();
  if (trimmed.length <= 6) return "••••••";
  return `${trimmed.slice(0, 3)}••••${trimmed.slice(-3)}`;
}

export async function GET() {
  try {
    let envContent = "";
    if (fs.existsSync(ENV_LOCAL_PATH)) {
      try {
        envContent = fs.readFileSync(ENV_LOCAL_PATH, "utf-8");
      } catch (e) {
        // Ignored if unreadable or in read-only environment
      }
    }

    const getVal = (key: string): string => {
      if (process.env[key]) return process.env[key]!.trim();
      const regex = new RegExp(`^${key}=(.*)$`, "m");
      const match = envContent.match(regex);
      return match ? match[1].trim() : "";
    };

    const igToken = getVal("INSTAGRAM_ACCESS_TOKEN");
    const igBusinessId = getVal("INSTAGRAM_BUSINESS_ID");
    const fbPageId = getVal("FACEBOOK_PAGE_ID");
    const ytApiKey = getVal("YOUTUBE_API_KEY");
    const ytClientId = getVal("YOUTUBE_CLIENT_ID");
    const ytSecret = getVal("YOUTUBE_CLIENT_SECRET");
    const ytRefresh = getVal("YOUTUBE_REFRESH_TOKEN");
    const { apiKey: geminiKey, sourceEnvName: geminiKeySource } = resolveGeminiApiKey(getVal);
    const directGeminiKey = getVal("GEMINI_API_KEY");
    const googleGenAiKey = getVal("GOOGLE_GENERATIVE_AI_API_KEY");
    const adminSecret = getVal("ADMIN_SECRET");

    const isVercel = Boolean(
      process.env.VERCEL ||
      process.env.VERCEL_ENV ||
      process.env.NEXT_PUBLIC_VERCEL_ENV ||
      process.env.NODE_ENV === "production"
    );

    // SECURITY: Never return raw secrets to the browser.
    // Return only connection status, masked previews, and variable readiness.
    return NextResponse.json({
      success: true,
      isVercel,
      environment: isVercel ? "vercel" : "local",
      instagramConfigured: Boolean(igToken && igToken.length > 10 && igBusinessId),
      youtubeConfigured: Boolean(ytClientId && ytSecret && ytRefresh && ytRefresh.length > 10),
      geminiConfigured: Boolean(geminiKey && geminiKey.length > 10),
      geminiKeySource,
      adminConfigured: Boolean(adminSecret && adminSecret.length > 0),

      // Masked previews (for verification without leaking)
      maskedInstagramToken: maskSecret(igToken),
      instagramBusinessId: maskId(igBusinessId),
      facebookPageId: maskId(fbPageId),
      youtubeApiKey: maskSecret(ytApiKey),
      youtubeClientId: maskId(ytClientId),
      maskedYoutubeSecret: maskSecret(ytSecret),
      maskedYoutubeRefreshToken: maskSecret(ytRefresh),
      maskedGeminiKey: maskSecret(geminiKey),

      variablesStatus: {
        INSTAGRAM_ACCESS_TOKEN: Boolean(igToken && igToken.length > 10),
        INSTAGRAM_BUSINESS_ID: Boolean(igBusinessId && igBusinessId.length > 0),
        FACEBOOK_PAGE_ID: Boolean(fbPageId && fbPageId.length > 0),
        YOUTUBE_CLIENT_ID: Boolean(ytClientId && ytClientId.length > 0),
        YOUTUBE_CLIENT_SECRET: Boolean(ytSecret && ytSecret.length > 0),
        YOUTUBE_REFRESH_TOKEN: Boolean(ytRefresh && ytRefresh.length > 10),
        YOUTUBE_API_KEY: Boolean(ytApiKey && ytApiKey.length > 0),
        GEMINI_API_KEY: Boolean(directGeminiKey && directGeminiKey.length > 10),
        GOOGLE_GENERATIVE_AI_API_KEY: Boolean(googleGenAiKey && googleGenAiKey.length > 10),
        ADMIN_SECRET: Boolean(adminSecret && adminSecret.length > 0),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    // 1. ADMIN AUTHORIZATION CHECK
    // Verify x-admin-key header or body adminSecret against process.env.ADMIN_SECRET
    const adminKeyHeader = req.headers.get("x-admin-key") || data.adminSecret || "";
    const currentAdminSecret = process.env.ADMIN_SECRET || "";

    if (currentAdminSecret && adminKeyHeader !== currentAdminSecret) {
      return NextResponse.json(
        {
          success: false,
          error: "Akses Ditolak: Kunci Admin (Admin Secret) salah atau belum diisi.",
        },
        { status: 401 }
      );
    }

    const isVercel = Boolean(
      process.env.VERCEL ||
      process.env.VERCEL_ENV ||
      process.env.NEXT_PUBLIC_VERCEL_ENV ||
      process.env.NODE_ENV === "production"
    );

    // 2. VERCEL ONLINE ENVIRONMENT SAFETY:
    // Strictly prevent writing to .env.local from online web.
    // In production, environment variables are managed securely via Vercel Dashboard.
    if (isVercel) {
      return NextResponse.json(
        {
          success: false,
          isVercel: true,
          error:
            "Aplikasi sedang online di Vercel. Sesuai standar keamanan cloud, file .env.local tidak dapat ditulis dari web. Silakan atur variabel di Vercel Dashboard (Settings > Environment Variables).",
        },
        { status: 400 }
      );
    }

    // Helper to keep existing secret if user didn't provide a new one
    const resolveSecret = (incoming: string | undefined, currentKey: string): string => {
      if (!incoming || incoming.includes("••••") || incoming.trim() === "") {
        return process.env[currentKey] || "";
      }
      return incoming.trim();
    };

    const newIgToken = resolveSecret(data.instagramAccessToken, "INSTAGRAM_ACCESS_TOKEN");
    const newIgBusinessId = resolveSecret(data.instagramBusinessId, "INSTAGRAM_BUSINESS_ID");
    const newFbPageId = resolveSecret(data.facebookPageId, "FACEBOOK_PAGE_ID");
    const newYtApiKey = resolveSecret(data.youtubeApiKey, "YOUTUBE_API_KEY");
    const newYtClientId = resolveSecret(data.youtubeClientId, "YOUTUBE_CLIENT_ID");
    const newYtSecret = resolveSecret(data.youtubeClientSecret, "YOUTUBE_CLIENT_SECRET");
    const newYtRefresh = resolveSecret(data.youtubeRefreshToken, "YOUTUBE_REFRESH_TOKEN");
    const newGeminiKey = resolveSecret(data.geminiApiKey, "GEMINI_API_KEY");
    const newAdminSecret = data.newAdminSecret ? data.newAdminSecret.trim() : (data.adminSecret?.trim() || currentAdminSecret);

    // Update in-memory process.env for current session
    if (newIgToken) process.env.INSTAGRAM_ACCESS_TOKEN = newIgToken;
    if (newIgBusinessId) process.env.INSTAGRAM_BUSINESS_ID = newIgBusinessId;
    if (newFbPageId) process.env.FACEBOOK_PAGE_ID = newFbPageId;
    if (newYtApiKey) process.env.YOUTUBE_API_KEY = newYtApiKey;
    if (newYtClientId) process.env.YOUTUBE_CLIENT_ID = newYtClientId;
    if (newYtSecret) process.env.YOUTUBE_CLIENT_SECRET = newYtSecret;
    if (newYtRefresh) process.env.YOUTUBE_REFRESH_TOKEN = newYtRefresh;
    if (newGeminiKey) process.env.GEMINI_API_KEY = newGeminiKey;
    if (newAdminSecret) process.env.ADMIN_SECRET = newAdminSecret;

    // 3. LOCAL ENVIRONMENT: Safely write to .env.local only in local development
    try {
      const envLines = [
        `# Cahaya Humaira Auto Dakwah Video - Secure Environment Configurations`,
        `# Diperbarui secara aman: ${new Date().toISOString()}`,
        ``,
        `# --- KUNCI KEAMANAN ADMIN ---`,
        `ADMIN_SECRET=${newAdminSecret}`,
        ``,
        `# --- META GRAPH API (INSTAGRAM REELS) ---`,
        `INSTAGRAM_ACCESS_TOKEN=${newIgToken}`,
        `INSTAGRAM_BUSINESS_ID=${newIgBusinessId}`,
        `FACEBOOK_PAGE_ID=${newFbPageId}`,
        ``,
        `# --- GOOGLE YOUTUBE DATA API V3 (OAUTH 2.0) ---`,
        `YOUTUBE_API_KEY=${newYtApiKey}`,
        `YOUTUBE_CLIENT_ID=${newYtClientId}`,
        `YOUTUBE_CLIENT_SECRET=${newYtSecret}`,
        `YOUTUBE_REFRESH_TOKEN=${newYtRefresh}`,
        ``,
        `# --- GOOGLE GEMINI AI ---`,
        `GEMINI_API_KEY=${newGeminiKey}`,
        ``,
      ].join("\n");

      fs.writeFileSync(ENV_LOCAL_PATH, envLines, "utf-8");

      return NextResponse.json({
        success: true,
        message: "Pengaturan API berhasil disimpan ke .env.local dengan proteksi Admin!",
      });
    } catch (fsErr: any) {
      // In case write is restricted
      return NextResponse.json({
        success: true,
        message: "Pengaturan aktif di memori runtime server lokal.",
      });
    }
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Gagal menyimpan konfigurasi" },
      { status: 500 }
    );
  }
}
