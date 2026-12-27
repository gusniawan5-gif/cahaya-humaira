import { NextRequest, NextResponse } from "next/server";
import { generateYouTubeAuthUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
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

  const redirectUri =
    process.env.YOUTUBE_REDIRECT_URI?.trim() ||
    `${req.nextUrl.origin}/api/youtube/callback`;

  // generateYouTubeAuthUrl sets access_type="offline" and prompt="consent"
  const authUrl = generateYouTubeAuthUrl(clientId, clientSecret, redirectUri);

  if (req.nextUrl.searchParams.get("format") === "json") {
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
