import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/auth";
import { generateYouTubeAuthUrl, getYouTubeRedirectUri } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const isJsonFormat = req.nextUrl.searchParams.get("format") === "json";
  const authError = requireAdminAuth(req);
  if (authError) {
    if (!isJsonFormat && authError.status === 401) {
      const loginUrl = new URL("/login", req.nextUrl.origin);
      loginUrl.searchParams.set("next", "/api/youtube/auth");
      return NextResponse.redirect(loginUrl);
    }
    return authError;
  }

  const clientId = process.env.YOUTUBE_CLIENT_ID?.trim() || "";
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET?.trim() || "";

  const missingVariables: string[] = [];
  if (!clientId) missingVariables.push("YOUTUBE_CLIENT_ID");
  if (!clientSecret) missingVariables.push("YOUTUBE_CLIENT_SECRET");

  if (missingVariables.length > 0) {
    return NextResponse.json(
      {
        success: false,
        error: `Variabel environment YouTube berikut belum diisi: ${missingVariables.join(", ")}`,
        missingVariables,
      },
      { status: 500 }
    );
  }

  const redirectUri = getYouTubeRedirectUri();

  // generateYouTubeAuthUrl sets access_type="offline" and prompt="consent"
  const authUrl = generateYouTubeAuthUrl(clientId, clientSecret, redirectUri);

  if (isJsonFormat) {
    return NextResponse.json({
      success: true,
      authUrl,
      accessType: "offline",
      prompt: "consent",
      redirectUri,
    });
  }

  return NextResponse.redirect(authUrl);
}
