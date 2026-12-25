import { NextRequest, NextResponse } from "next/server";
import { createResumableUploadSession } from "@/lib/youtube";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title = "Kajian Islam Cahaya Humaira",
      description = "",
      tags = "",
      privacyStatus = "public",
      fileSizeBytes = 0,
      mimeType = "video/mp4",
      isShorts = false,
      simulate = false,
    } = body;

    // SECURITY: Always prioritize server-side environment variables
    const clientId = process.env.YOUTUBE_CLIENT_ID || "";
    const clientSecret = process.env.YOUTUBE_CLIENT_SECRET || "";
    const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN || "";

    const parsedTags = tags
      ? tags.split(",").map((t: string) => t.trim()).filter(Boolean)
      : ["Cahaya Humaira", "Dakwah Sunnah", "Jambi Mengaji"];

    // Simulation / Sandbox Mode
    if (simulate || !clientId || !clientSecret || !refreshToken || fileSizeBytes <= 0) {
      const dummySessionId = "CH_SESSION_" + Math.random().toString(36).substring(2, 11);
      return NextResponse.json({
        success: true,
        isSimulation: true,
        uploadUrl: `https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&upload_id=${dummySessionId}`,
        isShorts,
        notice:
          !clientId || !refreshToken
            ? "Mode Simulasi Aktif: Kredensial YouTube belum lengkap di Environment Variables server. Proses upload akan disimulasikan."
            : undefined,
      });
    }

    // REAL YOUTUBE RESUMABLE SESSION INITIATION
    const result = await createResumableUploadSession({
      clientId,
      clientSecret,
      refreshToken,
      title,
      description,
      tags: parsedTags,
      privacyStatus,
      fileSizeBytes: Number(fileSizeBytes),
      mimeType,
      isShorts,
    });

    return NextResponse.json({
      success: true,
      isSimulation: false,
      uploadUrl: result.uploadUrl,
      isShorts: result.isShorts,
    });
  } catch (error: any) {
    const errorMsg =
      error?.response?.data?.error?.message ||
      error?.message ||
      "Gagal menginisiasi sesi upload YouTube.";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
