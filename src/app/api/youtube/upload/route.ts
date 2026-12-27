import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/auth";
import { uploadVideoToYouTube } from "@/lib/youtube";

export async function POST(req: NextRequest) {
  const authError = requireAdminAuth(req);
  if (authError) return authError;

  try {
    const contentType = req.headers.get("content-type") || "";

    let title = "";
    let description = "";
    let tagsStr = "";
    let privacyStatus: "public" | "unlisted" | "private" = "public";
    let isShorts = false;
    let videoBuffer: Buffer | null = null;
    let simulate = false;

    // SECURITY HARDENING: Default to server-side process.env
    let clientId = process.env.YOUTUBE_CLIENT_ID || "";
    let clientSecret = process.env.YOUTUBE_CLIENT_SECRET || "";
    let refreshToken = process.env.YOUTUBE_REFRESH_TOKEN || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      title = (formData.get("title") as string) || "Kajian Muslimah Cahaya Humaira";
      description = (formData.get("description") as string) || "";
      tagsStr = (formData.get("tags") as string) || "";
      privacyStatus = (formData.get("privacyStatus") as any) || "public";
      isShorts = formData.get("isShorts") === "true";
      simulate = formData.get("simulate") === "true";

      const file = formData.get("video") as File | null;
      if (file) {
        const arrayBuffer = await file.arrayBuffer();
        videoBuffer = Buffer.from(arrayBuffer);
      }

      // Only override if client specifically provided a non-masked new value
      const customClientId = formData.get("clientId") as string;
      const customClientSecret = formData.get("clientSecret") as string;
      const customRefreshToken = formData.get("refreshToken") as string;

      if (customClientId && !customClientId.includes("••••")) clientId = customClientId;
      if (customClientSecret && !customClientSecret.includes("••••")) clientSecret = customClientSecret;
      if (customRefreshToken && !customRefreshToken.includes("••••")) refreshToken = customRefreshToken;
    } else {
      const body = await req.json();
      title = body.title || "Kajian Muslimah Cahaya Humaira";
      description = body.description || "";
      tagsStr = body.tags || "";
      privacyStatus = body.privacyStatus || "public";
      isShorts = body.isShorts || false;
      simulate = body.simulate || false;

      if (body.clientId && !body.clientId.includes("••••")) clientId = body.clientId;
      if (body.clientSecret && !body.clientSecret.includes("••••")) clientSecret = body.clientSecret;
      if (body.refreshToken && !body.refreshToken.includes("••••")) refreshToken = body.refreshToken;
    }

    const tags = tagsStr
      ? tagsStr.split(",").map((t: string) => t.trim())
      : ["Cahaya Humaira", "Dakwah Sunnah", "Jambi Mengaji"];

    // Simulation mode ONLY when explicitly requested by user
    if (simulate) {
      const dummyId = "CH_SIM_" + Math.random().toString(36).substring(2, 9);
      return NextResponse.json({
        success: true,
        isSimulation: true,
        videoId: dummyId,
        isShorts,
        title,
        privacyStatus,
        message: "SIMULASI: Mode simulasi dipilih secara eksplisit. Tidak ada video yang diunggah ke YouTube.",
      });
    }

    const missingVariables: string[] = [];
    if (!clientId) missingVariables.push("YOUTUBE_CLIENT_ID");
    if (!clientSecret) missingVariables.push("YOUTUBE_CLIENT_SECRET");
    if (!refreshToken) missingVariables.push("YOUTUBE_REFRESH_TOKEN");

    if (missingVariables.length > 0) {
      console.error("[youtube/upload] Variabel YouTube kosong:", missingVariables.join(", "));
      return NextResponse.json(
        {
          success: false,
          error: `Upload gagal: variabel environment berikut masih kosong: ${missingVariables.join(", ")}.`,
          missingVariables,
        },
        { status: 400 }
      );
    }

    if (!videoBuffer) {
      return NextResponse.json(
        {
          success: false,
          error: "File video tidak ditemukan dalam permintaan upload.",
        },
        { status: 400 }
      );
    }

    // REAL YOUTUBE DATA API UPLOAD
    const uploadResult = await uploadVideoToYouTube({
      clientId,
      clientSecret,
      refreshToken,
      title,
      description,
      tags,
      privacyStatus,
      isShorts,
      videoBuffer,
    });

    return NextResponse.json({
      success: true,
      isSimulation: false,
      videoId: uploadResult.videoId,
      videoUrl: uploadResult.videoUrl,
      isShorts: uploadResult.isShorts,
      title,
    });
  } catch (error: any) {
    const errorMsg =
      error?.response?.data?.error?.message ||
      error?.message ||
      "Gagal mengunggah video ke YouTube.";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
