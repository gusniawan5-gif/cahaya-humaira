import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/auth";
import { createResumableUploadSession } from "@/lib/youtube";

export async function POST(req: NextRequest) {
  const authError = requireAdminAuth(req);
  if (authError) return authError;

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

    // Simulation mode ONLY when explicitly requested by user
    if (simulate) {
      const dummySessionId = "CH_SESSION_" + Math.random().toString(36).substring(2, 11);
      return NextResponse.json({
        success: true,
        isSimulation: true,
        uploadUrl: `https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&upload_id=${dummySessionId}`,
        isShorts,
        notice: "SIMULASI: Mode simulasi dipilih secara eksplisit. Tidak ada video yang diunggah ke YouTube.",
      });
    }

    const missingVariables: string[] = [];
    if (!clientId) missingVariables.push("YOUTUBE_CLIENT_ID");
    if (!clientSecret) missingVariables.push("YOUTUBE_CLIENT_SECRET");
    if (!refreshToken) missingVariables.push("YOUTUBE_REFRESH_TOKEN");

    if (missingVariables.length > 0) {
      console.error("[youtube/resumable-init] Variabel YouTube kosong:", missingVariables.join(", "));
      return NextResponse.json(
        {
          success: false,
          error: `Upload gagal: variabel environment berikut masih kosong: ${missingVariables.join(", ")}.`,
          missingVariables,
        },
        { status: 400 }
      );
    }

    if (fileSizeBytes <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Ukuran file video tidak valid (0 byte).",
        },
        { status: 400 }
      );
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
