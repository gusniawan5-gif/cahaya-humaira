import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/auth";
import {
  createReelsContainer,
  checkContainerStatus,
  publishReelsContainer,
} from "@/lib/instagram";

export async function POST(req: NextRequest) {
  const authError = requireAdminAuth(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const {
      accessToken,
      instagramBusinessId,
      videoUrl,
      caption,
      shareToFeed = true,
      simulate = false,
    } = body;

    // SECURITY HARDENING: Always prioritize server-side environment variables.
    // Ignore any masked preview string (e.g. ••••) from client.
    const resolvedToken =
      accessToken && !accessToken.includes("••••")
        ? accessToken
        : process.env.INSTAGRAM_ACCESS_TOKEN || "";

    const resolvedIgId =
      instagramBusinessId && !instagramBusinessId.includes("••••")
        ? instagramBusinessId
        : process.env.INSTAGRAM_BUSINESS_ID || "";

    // Simulation mode ONLY when explicitly requested by user
    if (simulate) {
      return NextResponse.json({
        success: true,
        isSimulation: true,
        steps: [
          {
            step: 1,
            title: "Inisiasi Container Reels (SIMULASI)",
            status: "success",
            message: "SIMULASI: Inisiasi container Reels disimulasikan.",
          },
          {
            step: 2,
            title: "Pengecekan Status Encoding (SIMULASI)",
            status: "success",
            message: "SIMULASI: Status encoding disimulasikan.",
          },
          {
            step: 3,
            title: "Publikasi Reels (SIMULASI)",
            status: "success",
            message: "SIMULASI: Tidak ada video yang dikirim ke Instagram.",
          },
        ],
        mediaId: "SIMULASI_IG",
        notice: "SIMULASI: Mode simulasi dipilih secara eksplisit. Tidak ada konten yang dikirim ke Instagram.",
      });
    }

    const missingVariables: string[] = [];
    if (!resolvedToken) missingVariables.push("INSTAGRAM_ACCESS_TOKEN");
    if (!resolvedIgId) missingVariables.push("INSTAGRAM_BUSINESS_ID");

    if (missingVariables.length > 0) {
      console.error("[instagram/publish] Variabel Instagram kosong:", missingVariables.join(", "));
      return NextResponse.json(
        {
          success: false,
          error: `Publikasi Instagram gagal: variabel environment berikut masih kosong: ${missingVariables.join(", ")}.`,
          missingVariables,
        },
        { status: 400 }
      );
    }

    const isLocalBlob = videoUrl && (videoUrl.startsWith("blob:") || videoUrl.startsWith("data:"));
    if (!videoUrl || isLocalBlob) {
      return NextResponse.json(
        {
          success: false,
          error: isLocalBlob
            ? "Instagram Graph API membutuhkan URL video publik (HTTPS), bukan URL blob/data lokal."
            : "URL video wajib diisi untuk publikasi Instagram Reels.",
        },
        { status: 400 }
      );
    }

    // REAL INSTAGRAM GRAPH API EXECUTION
    const logs = [];

    // Step 1: Inisiasi Container Reels
    const containerResult = await createReelsContainer({
      accessToken: resolvedToken,
      instagramBusinessId: resolvedIgId,
      videoUrl,
      caption,
      shareToFeed,
    });
    logs.push({
      step: 1,
      title: "Inisiasi Container Reels",
      status: "success",
      message: `Container media dibuat dengan ID: ${containerResult.containerId}`,
    });

    // Step 2: Tunggu status FINISHED
    await checkContainerStatus(containerResult.containerId, resolvedToken);
    logs.push({
      step: 2,
      title: "Pengecekan Status Encoding Instagram",
      status: "success",
      message: "Status video telah FINISHED dan siap dipublikasikan.",
    });

    // Step 3: Publish
    const publishResult = await publishReelsContainer(
      containerResult.containerId,
      resolvedIgId,
      resolvedToken
    );
    logs.push({
      step: 3,
      title: "Publikasi ke Akun @cahayahumaira",
      status: "success",
      message: `Berhasil terbit dengan Media ID: ${publishResult.mediaId}`,
    });

    return NextResponse.json({
      success: true,
      isSimulation: false,
      steps: logs,
      mediaId: publishResult.mediaId,
      permalink: `https://www.instagram.com/p/${publishResult.mediaId}`,
    });
  } catch (error: any) {
    const errorMsg =
      error?.response?.data?.error?.message ||
      error?.message ||
      "Gagal mempublikasikan ke Instagram Reels.";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
