import { NextResponse } from "next/server";
import { google } from "googleapis";
import { getRuntimeEnvironment, resolveGeminiApiKey } from "@/lib/env";
import { getYouTubeOAuth2Client, getYouTubeRedirectUri } from "@/lib/youtube";

export const dynamic = "force-dynamic";

const REQUIRED_YOUTUBE_VARS = [
  "YOUTUBE_CLIENT_ID",
  "YOUTUBE_CLIENT_SECRET",
  "YOUTUBE_REFRESH_TOKEN",
] as const;

const OPTIONAL_YOUTUBE_VARS = [
  "YOUTUBE_REDIRECT_URI",
  "YOUTUBE_API_KEY",
] as const;

export async function GET() {
  const { environment, isVercel } = getRuntimeEnvironment();

  const variables: Record<string, boolean> = {};
  const missingVariables: string[] = [];
  const optionalMissingVariables: string[] = [];

  for (const key of REQUIRED_YOUTUBE_VARS) {
    const hasValue = Boolean(process.env[key]?.trim());
    variables[key] = hasValue;
    if (!hasValue) missingVariables.push(key);
  }

  for (const key of OPTIONAL_YOUTUBE_VARS) {
    const hasValue = Boolean(process.env[key]?.trim());
    variables[key] = hasValue;
    if (!hasValue) optionalMissingVariables.push(key);
  }

  const gemini = resolveGeminiApiKey();
  const configured = missingVariables.length === 0;

  if (!configured) {
    return NextResponse.json({
      success: true,
      connected: false,
      configured: false,
      environment,
      isVercel,
      channelTitle: null,
      channelId: null,
      googleError: null,
      missingVariables,
      optionalMissingVariables,
      variables,
      gemini: {
        configured: Boolean(gemini.apiKey),
        activeVariable: gemini.sourceEnvName,
      },
      message: `Variabel YouTube berikut masih kosong pada lingkungan ${environment}: ${missingVariables.join(", ")}.`,
    });
  }

  try {
    const clientId = process.env.YOUTUBE_CLIENT_ID!.trim();
    const clientSecret = process.env.YOUTUBE_CLIENT_SECRET!.trim();
    const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN!.trim();

    const oauth2Client = getYouTubeOAuth2Client(
      clientId,
      clientSecret,
      getYouTubeRedirectUri()
    );
    oauth2Client.setCredentials({ refresh_token: refreshToken });

    const youtube = google.youtube({ version: "v3", auth: oauth2Client });
    const res = await youtube.channels.list({
      part: ["snippet"],
      mine: true,
    });

    const channel = res.data.items?.[0];
    const channelTitle = channel?.snippet?.title || "Channel YouTube Terhubung";
    const channelId = channel?.id || null;

    return NextResponse.json({
      success: true,
      connected: true,
      configured: true,
      environment,
      isVercel,
      channelTitle,
      channelId,
      googleError: null,
      missingVariables: [],
      optionalMissingVariables,
      variables,
      gemini: {
        configured: Boolean(gemini.apiKey),
        activeVariable: gemini.sourceEnvName,
      },
      message: `Terhubung ke channel "${channelTitle}" pada lingkungan ${environment}.`,
    });
  } catch (error: any) {
    const errorCode = error?.response?.data?.error;
    const errorDesc = error?.response?.data?.error_description;
    const apiMessage = error?.response?.data?.error?.message;
    const googleError =
      (typeof errorCode === "string" && errorDesc
        ? `${errorCode}: ${errorDesc}`
        : typeof errorCode === "string"
        ? errorCode
        : apiMessage || error?.message || "Gagal memverifikasi token YouTube ke Google.") as string;

    console.error("[youtube/status] Verifikasi YouTube gagal:", googleError);

    return NextResponse.json({
      success: true,
      connected: false,
      configured: true,
      environment,
      isVercel,
      channelTitle: null,
      channelId: null,
      googleError,
      missingVariables: [],
      optionalMissingVariables,
      variables,
      gemini: {
        configured: Boolean(gemini.apiKey),
        activeVariable: gemini.sourceEnvName,
      },
      message: `Gagal terhubung ke YouTube pada lingkungan ${environment}: ${googleError}`,
    });
  }
}
