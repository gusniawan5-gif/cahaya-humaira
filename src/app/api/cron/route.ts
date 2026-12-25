import { NextRequest, NextResponse } from "next/server";
import { list, del } from "@vercel/blob";
import { google } from "googleapis";
import { Readable } from "stream";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    // Wajib menggunakan CRON_SECRET untuk otorisasi Vercel Cron
    const cronSecret = process.env.CRON_SECRET;
    const authHeader = req.headers.get("authorization");
    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const timeSlot = req.nextUrl.searchParams.get("time") || "subuh";
    console.log(
      `[cron] Cahaya Humaira cron berjalan (slot: ${timeSlot}) pada ${new Date().toISOString()}`
    );

    // 1. Ambil daftar video dari Vercel Blob
    const { blobs } = await list({ prefix: "videos/" });

    if (blobs.length === 0) {
      return NextResponse.json({
        success: true,
        message: "Tidak ada video di antrean Vercel Blob (prefix: videos/).",
      });
    }

    const videoToUpload = blobs[0];
    console.log("[cron] Memproses video dari Blob:", videoToUpload.pathname);

    // 2. Validasi environment variables YouTube
    const clientId = process.env.YOUTUBE_CLIENT_ID || "";
    const clientSecret = process.env.YOUTUBE_CLIENT_SECRET || "";
    const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN || "";

    if (!clientId || !clientSecret || !refreshToken) {
      console.error("[cron] Kredensial YouTube belum lengkap di Environment Variables.");
      return NextResponse.json(
        {
          success: false,
          error:
            "Kredensial YouTube (YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET / YOUTUBE_REFRESH_TOKEN) belum lengkap di Environment Variables.",
        },
        { status: 500 }
      );
    }

    // 3. Setup YouTube API OAuth2
    const oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      process.env.YOUTUBE_REDIRECT_URI
    );
    oauth2Client.setCredentials({ refresh_token: refreshToken });

    const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    // 4. Download video dari Vercel Blob
    const videoResponse = await fetch(videoToUpload.url);
    if (!videoResponse.ok) {
      throw new Error(`Gagal mengunduh video dari Vercel Blob (HTTP ${videoResponse.status}).`);
    }
    const videoBuffer = await videoResponse.arrayBuffer();

    // 5. Bentuk judul dari nama file
    const fileName = videoToUpload.pathname
      .replace(/^videos\//, "")
      .replace(/\.(mp4|mov)$/i, "");
    const cleanTitle = fileName
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase())
      .trim();

    // 6. Upload ke YouTube
    const youtubeResponse = await youtube.videos.insert({
      part: ["snippet", "status"],
      requestBody: {
        snippet: {
          title: `${cleanTitle} | Cahaya Humaira`.slice(0, 100),
          description: `Bismillah.\n\n${cleanTitle} - Kajian Dakwah Islam.\n\nSemoga bermanfaat untuk kita semua. Jangan lupa Subscribe channel Cahaya Humaira untuk dakwah harian.\n\nBarakallahu fiikum.\n\n#CahayaHumaira #Dakwah #Adab #Akhlak #KajianIslam`,
          tags: [
            "cahaya humaira",
            "dakwah islam",
            "adab",
            "akhlak",
            "kajian islam",
            "ceramah",
          ],
          categoryId: "22",
        },
        status: {
          privacyStatus: "public",
          selfDeclaredMadeForKids: false,
        },
      },
      media: {
        body: Readable.from(Buffer.from(videoBuffer)),
      },
    });

    const youtubeId = youtubeResponse.data.id;
    console.log("[cron] Berhasil upload ke YouTube, Video ID:", youtubeId);

    // 7. Hapus dari Vercel Blob agar hemat kuota storage
    await del(videoToUpload.url);

    return NextResponse.json({
      success: true,
      slot: timeSlot,
      youtubeId,
      title: cleanTitle,
    });
  } catch (error: any) {
    const errMsg =
      error?.response?.data?.error?.message ||
      error?.response?.data?.error ||
      error?.message ||
      "Terjadi kesalahan saat menjalankan cron upload.";
    console.error("[cron] Error:", errMsg);
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
