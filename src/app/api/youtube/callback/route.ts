import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/auth";
import { getYouTubeOAuth2Client, getYouTubeRedirectUri } from "@/lib/youtube";

export const dynamic = "force-dynamic";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderHtmlPage(title: string, bodyHtml: string, status = 200): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #fdfaf5; color: #3a243b; margin: 0; padding: 24px; display: flex; justify-content: center; }
    .card { max-width: 640px; width: 100%; background: #fff; border: 1px solid #e6d5b8; border-radius: 16px; padding: 24px; box-shadow: 0 8px 24px rgba(0,0,0,0.06); }
    h1 { font-size: 20px; margin-top: 0; }
    .warn { background: #fffbeb; border: 1px solid #fcd34d; color: #92400e; padding: 12px; border-radius: 10px; font-size: 13px; margin: 12px 0; }
    .err { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; padding: 12px; border-radius: 10px; font-size: 13px; margin: 12px 0; }
    .ok { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; padding: 12px; border-radius: 10px; font-size: 13px; margin: 12px 0; }
    textarea { width: 100%; box-sizing: border-box; font-family: monospace; font-size: 13px; padding: 10px; border-radius: 10px; border: 1px solid #d1d5db; background: #f9fafb; resize: vertical; }
    button, a.btn { display: inline-block; margin-top: 12px; padding: 10px 16px; border-radius: 10px; border: none; background: #4a2545; color: #fff; font-weight: 600; font-size: 13px; cursor: pointer; text-decoration: none; }
    code { background: #f3f4f6; padding: 2px 6px; border-radius: 6px; font-size: 12px; }
  </style>
</head>
<body>
  <div class="card">
    ${bodyHtml}
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

export async function GET(req: NextRequest) {
  const authError = requireAdminAuth(req);
  if (authError) {
    if (authError.status === 401) {
      const loginUrl = new URL("/login", req.nextUrl.origin);
      loginUrl.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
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
    return renderHtmlPage(
      "Konfigurasi YouTube Belum Lengkap",
      `<h1>Konfigurasi YouTube Belum Lengkap</h1>
       <div class="err">Variabel environment berikut masih kosong: <code>${escapeHtml(missingVariables.join(", "))}</code>.</div>
       <a class="btn" href="/">Kembali ke Dashboard</a>`,
      500
    );
  }

  const oauthError = req.nextUrl.searchParams.get("error");
  if (oauthError) {
    return renderHtmlPage(
      "Otorisasi YouTube Dibatalkan",
      `<h1>Otorisasi YouTube Gagal / Dibatalkan</h1>
       <div class="err">Google mengembalikan error: <code>${escapeHtml(oauthError)}</code>.</div>
       <a class="btn" href="/api/youtube/auth">Coba Otorisasi Ulang</a>`,
      400
    );
  }

  const code = req.nextUrl.searchParams.get("code")?.trim();
  if (!code) {
    return renderHtmlPage(
      "Kode Otorisasi Tidak Ditemukan",
      `<h1>Parameter <code>code</code> Tidak Ditemukan</h1>
       <div class="err">Halaman callback ini harus dipanggil oleh Google OAuth setelah menyetujui akses di <code>/api/youtube/auth</code>.</div>
       <a class="btn" href="/api/youtube/auth">Mulai Otorisasi YouTube</a>`,
      400
    );
  }

  const redirectUri = getYouTubeRedirectUri();

  try {
    const oauth2Client = getYouTubeOAuth2Client(clientId, clientSecret, redirectUri);
    const { tokens } = await oauth2Client.getToken(code);

    // SECURITY: Never log, write, or persist refresh_token anywhere on server or client storage.
    if (tokens.refresh_token) {
      return renderHtmlPage(
        "YouTube Refresh Token",
        `<h1>Refresh Token YouTube Berhasil Dibuat</h1>
         <div class="ok">Salin token di bawah ini <strong>sekarang juga</strong> dan tempelkan ke variabel <code>YOUTUBE_REFRESH_TOKEN</code> di Vercel Environment Variables. Token ini hanya ditampilkan sekali dan tidak disimpan di server maupun log.</div>
         <textarea id="rt" rows="3" readonly>${escapeHtml(tokens.refresh_token)}</textarea>
         <br />
         <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('rt').value).then(() => { this.textContent = 'Tersalin!'; })">Salin Refresh Token</button>
         <a class="btn" href="/" style="margin-left:8px;background:#6b7280;">Kembali ke Dashboard</a>`
      );
    }

    return renderHtmlPage(
      "Refresh Token Tidak Dikembalikan",
      `<h1>Google Tidak Mengembalikan Refresh Token Baru</h1>
       <div class="warn">
         <p>Penukaran kode berhasil (<code>access_token</code> diterima), tetapi Google tidak menyertakan <code>refresh_token</code>.</p>
         <p><strong>Penyebab umum:</strong> Akun Google tersebut sebelumnya sudah pernah memberikan izin ke OAuth Client ID ini, sehingga Google hanya mengirim ulang <code>access_token</code> tanpa menerbitkan <code>refresh_token</code> baru.</p>
         <p><strong>Cara mengatasi:</strong> Buka <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer">Google Account Permissions</a>, cabut (<em>Remove access</em>) aplikasi ini, lalu jalankan ulang <a href="/api/youtube/auth">/api/youtube/auth</a>.</p>
       </div>
       <a class="btn" href="/api/youtube/auth">Ulangi Otorisasi (/api/youtube/auth)</a>`,
      200
    );
  } catch (err: any) {
    const googleErr =
      err?.response?.data?.error_description ||
      err?.response?.data?.error ||
      err?.message ||
      "Gagal menukar kode otorisasi dengan token.";

    console.error("[youtube/callback] Token exchange failed:", googleErr);

    return renderHtmlPage(
      "Gagal Menukar Token YouTube",
      `<h1>Gagal Menukar Kode dengan Token</h1>
       <div class="err">
         <p><strong>Error Google:</strong> <code>${escapeHtml(String(googleErr))}</code></p>
         <p><strong>Redirect URI yang digunakan:</strong> <code>${escapeHtml(redirectUri)}</code></p>
         <p>Pastikan <code>YOUTUBE_CLIENT_ID</code>, <code>YOUTUBE_CLIENT_SECRET</code>, dan Authorized Redirect URI di Google Cloud Console sama persis dengan nilai di atas.</p>
       </div>
       <a class="btn" href="/api/youtube/auth">Coba Otorisasi Ulang</a>`,
      400
    );
  }
}
