import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import {
  ShieldCheck,
  Lock,
  Youtube,
  Sparkles,
  Database,
  KeyRound,
  UserCheck,
  Share2,
  ArrowLeft,
  FileText,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Kebijakan Privasi (Privacy Policy) | Cahaya Humaira",
  description:
    "Kebijakan Privasi aplikasi Cahaya Humaira terkait pengelolaan konten dakwah, penggunaan Google OAuth, akses YouTube Data API v3, Gemini AI, dan perlindungan token.",
};

export default function PrivacyPolicyPage() {
  const updatedDate = "7 Desember 2026";

  return (
    <div className="min-h-screen bg-humaira-cream flex flex-col font-sans selection:bg-humaira-goldLight selection:text-humaira-plum">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-humaira-gold/30 text-xs sm:text-sm font-semibold text-humaira-plum hover:bg-humaira-goldLight/40 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 text-humaira-goldDark" />
            <span>Kembali ke Beranda</span>
          </Link>

          <Link
            href="/terms"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/80 border border-humaira-gold/25 text-xs sm:text-sm font-medium text-humaira-plumMuted hover:text-humaira-plum hover:bg-white transition-colors"
          >
            <FileText className="w-4 h-4 text-humaira-goldDark" />
            <span>Lihat Syarat &amp; Ketentuan</span>
          </Link>
        </div>

        <article className="islamic-card rounded-3xl p-6 sm:p-10 space-y-8">
          {/* Header Dokumen */}
          <header className="border-b border-humaira-gold/25 pb-6 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-humaira-goldLight text-humaira-goldDark border border-humaira-gold/40 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Dokumen Publik &bull; Privacy Policy</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-humaira-plum">
              Kebijakan Privasi Cahaya Humaira
            </h1>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Kebijakan Privasi ini menjelaskan bagaimana aplikasi{" "}
              <strong className="text-humaira-plum">Cahaya Humaira</strong> mengakses,
              menggunakan, menyimpan, dan melindungi data serta kredensial otorisasi saat
              digunakan untuk pengelolaan dan publikasi konten dakwah. Halaman ini dapat
              diakses secara publik tanpa perlu login.
            </p>
            <p className="text-xs text-humaira-plumMuted">
              Terakhir diperbarui: <span className="font-semibold text-humaira-plum">{updatedDate}</span>
            </p>
          </header>

          {/* 1. Tentang & Fungsi Aplikasi */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-humaira-goldLight text-humaira-goldDark flex items-center justify-center text-sm font-sans">
                1
              </span>
              <span>Fungsi Aplikasi Cahaya Humaira</span>
            </h2>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Cahaya Humaira adalah aplikasi web pengelolaan konten dakwah Islami yang
              dirancang untuk membantu pengelola konten dakwah keluarga dan muslimah (termasuk
              kanal <span className="font-semibold text-humaira-plum">@cahayahumaira</span>{" "}
              dan channel YouTube terkait) dalam:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-sm text-humaira-plumMuted">
              <li>Menyusun draf caption dan judul konten dakwah beserta rujukan dalil.</li>
              <li>Menyiapkan video pendek maupun video kajian serta membuat thumbnail vertikal (9:16).</li>
              <li>Mengunggah dan mempublikasikan video atau Shorts ke YouTube melalui YouTube Data API v3.</li>
              <li>Mempublikasikan Reels ke Instagram melalui Meta/Instagram Graph API (bila dikonfigurasi).</li>
              <li>Mencatat jadwal rencana publikasi konten pada antarmuka kalender dan jadwal lokal.</li>
            </ul>
          </section>

          {/* 2. Penggunaan Google OAuth dan Akses YouTube */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <Youtube className="w-5 h-5 text-red-600 shrink-0" />
              <span>2. Penggunaan Google OAuth &amp; Akses YouTube</span>
            </h2>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Untuk mempublikasikan video ke channel YouTube, Cahaya Humaira menggunakan
              protokol <strong className="text-humaira-plum">Google OAuth 2.0</strong> dan{" "}
              <strong className="text-humaira-plum">YouTube Data API v3</strong>. Ruang lingkup
              izin (<em>OAuth scopes</em>) yang dikonfigurasi pada aplikasi ini meliputi:
            </p>
            <div className="bg-humaira-cream/70 border border-humaira-gold/25 rounded-2xl p-4 space-y-2 text-sm text-humaira-plumMuted">
              <div>
                <code className="text-xs bg-white px-2 py-0.5 rounded border border-humaira-gold/30 text-humaira-plum font-semibold">
                  https://www.googleapis.com/auth/youtube.upload
                </code>
                <p className="mt-1">
                  Digunakan secara khusus untuk mengunggah berkas video atau YouTube Shorts
                  beserta metadata video (judul, deskripsi/caption, tag, kategori, bahasa,
                  dan status privasi) ke channel YouTube yang diotorisasi.
                </p>
              </div>
              <div className="pt-2 border-t border-humaira-gold/15">
                <code className="text-xs bg-white px-2 py-0.5 rounded border border-humaira-gold/30 text-humaira-plum font-semibold">
                  https://www.googleapis.com/auth/youtube.readonly
                </code>
                <p className="mt-1">
                  Ruang lingkup baca dasar yang terdaftar pada konfigurasi OAuth aplikasi
                  untuk kebutuhan pembacaan atau verifikasi informasi dasar YouTube bila
                  diperlukan.
                </p>
              </div>
            </div>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Apabila pengguna mengaktifkan mode simulasi atau kredensial YouTube belum
              dikonfigurasi di server, aplikasi hanya mensimulasikan respons unggahan tanpa
              mengirim data video ke YouTube.
            </p>
          </section>

          {/* 3. Data yang Diakses, Digunakan, dan Disimpan */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <Database className="w-5 h-5 text-humaira-goldDark shrink-0" />
              <span>3. Data yang Diakses, Digunakan, dan Disimpan</span>
            </h2>
            <div className="space-y-3 text-sm text-humaira-plumMuted leading-relaxed">
              <div>
                <h3 className="font-semibold text-humaira-plum mb-1">
                  a. Data yang Diakses dan Diproses Saat Fitur Digunakan
                </h3>
                <ul className="list-disc pl-6 space-y-1">
                  <li>
                    <strong className="text-humaira-plum">Berkas &amp; Metadata Video:</strong>{" "}
                    file video (MP4/MOV), ukuran berkas, tipe MIME, durasi, judul, deskripsi
                    atau caption, tag, serta status privasi (<em>public</em>,{" "}
                    <em>unlisted</em>, atau <em>private</em>) untuk kebutuhan unggah ke YouTube.
                  </li>
                  <li>
                    <strong className="text-humaira-plum">Topik Konten Dakwah:</strong>{" "}
                    teks topik yang Anda ketikkan pada fitur Generator Konten untuk menghasilkan
                    draf caption dan saran judul.
                  </li>
                  <li>
                    <strong className="text-humaira-plum">Data Publikasi Instagram (Opsional):</strong>{" "}
                    URL video publik dan teks caption apabila pengguna menjalankan fitur
                    publikasi Instagram Reels.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-humaira-plum mb-1">
                  b. Penyimpanan Data Lokal di Peramban (Browser)
                </h3>
                <p>
                  Aplikasi ini tidak mengoperasikan basis data (<em>database</em>) pengguna
                  terpisah di server. Daftar jadwal posting dan catatan status konten
                  disimpan secara lokal di peramban pengguna melalui{" "}
                  <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded border border-humaira-gold/30">
                    localStorage
                  </code>{" "}
                  (kunci{" "}
                  <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded border border-humaira-gold/30">
                    cahaya_humaira_scheduled_posts
                  </code>
                  ), yang dapat mencakup judul, caption, waktu jadwal, platform target,
                  status, ID video hasil unggah, dan pratinjau thumbnail lokal bila ada.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-humaira-plum mb-1">
                  c. Penyimpanan Kredensial &amp; Konfigurasi API di Server
                </h3>
                <p>
                  Kredensial integrasi seperti{" "}
                  <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">YOUTUBE_CLIENT_ID</code>,{" "}
                  <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">YOUTUBE_CLIENT_SECRET</code>,{" "}
                  <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">YOUTUBE_REFRESH_TOKEN</code>,{" "}
                  <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">YOUTUBE_API_KEY</code>,{" "}
                  <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">GEMINI_API_KEY</code>, dan{" "}
                  <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">INSTAGRAM_ACCESS_TOKEN</code>{" "}
                  disimpan di sisi server melalui <em>Environment Variables</em> (misalnya pada
                  dashboard platform hosting seperti Vercel di lingkungan produksi, atau berkas{" "}
                  <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">.env.local</code>{" "}
                  pada pengembangan lokal).
                </p>
              </div>
            </div>
          </section>

          {/* 4. Perlindungan Token OAuth & Keamanan Kredensial */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <Lock className="w-5 h-5 text-humaira-sageDark shrink-0" />
              <span>4. Perlindungan Token OAuth &amp; Kredensial</span>
            </h2>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Aplikasi menerapkan langkah-langkah perlindungan teknis berikut pada
              implementasinya:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-sm text-humaira-plumMuted">
              <li>
                <strong className="text-humaira-plum">Penyimpanan Khusus Sisi Server:</strong>{" "}
                <em>Client Secret</em>, <em>Refresh Token</em> Google OAuth, dan kunci API
                disimpan sebagai variabel lingkungan server dan tidak dikirimkan dalam bentuk
                mentah ke peramban pengguna.
              </li>
              <li>
                <strong className="text-humaira-plum">Pratinjau Tersamar (Masking):</strong>{" "}
                Endpoint status pengaturan (<code className="text-xs">/api/settings</code>)
                hanya mengembalikan status keterisian variabel dan potongan teks yang disamarkan
                (misalnya <code className="text-xs">abcd••••••••wxyz</code>).
              </li>
              <li>
                <strong className="text-humaira-plum">Pertukaran Token di Server:</strong>{" "}
                Pertukaran <code className="text-xs">Refresh Token</code> menjadi{" "}
                <code className="text-xs">Access Token</code> sementara dilakukan di sisi
                server saat mengunggah video atau saat menginisiasi sesi{" "}
                <em>Resumable Upload</em> YouTube.
              </li>
              <li>
                <strong className="text-humaira-plum">Proteksi Perubahan Pengaturan:</strong>{" "}
                Perubahan konfigurasi melalui endpoint pengaturan dilindungi pemeriksaan{" "}
                <code className="text-xs">ADMIN_SECRET</code> (bila dikonfigurasi), dan
                penulisan berkas <code className="text-xs">.env.local</code> melalui antarmuka
                web dinonaktifkan saat aplikasi berjalan di lingkungan produksi/Vercel.
              </li>
            </ul>
          </section>

          {/* 5. Penggunaan Gemini AI */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-humaira-goldDark shrink-0" />
              <span>5. Penggunaan Gemini AI untuk Metadata dan Caption</span>
            </h2>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Cahaya Humaira memanfaatkan <strong className="text-humaira-plum">Google Gemini AI</strong>{" "}
              (melalui endpoint resmi Google Generative Language API dari sisi server
              menggunakan <code className="text-xs">GEMINI_API_KEY</code>) pada fitur
              Generator Konten untuk:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-sm text-humaira-plumMuted">
              <li>
                Memproses topik dakwah yang dimasukkan pengguna menjadi draf caption terstruktur
                (salam pembuka, pengantar tema, kutipan dalil Al-Qur&apos;an dan hadis,
                penjelasan, ajakan amal, serta penutup).
              </li>
              <li>
                Membantu pembentukan judul dan deskripsi/metadata konten yang siap diterapkan ke
                editor maupun formulir publikasi YouTube dan Instagram.
              </li>
              <li>
                Jika kunci API Gemini tidak aktif, permintaan melebihi batas waktu, atau hasil
                tidak lolos validasi struktur/tema, sistem otomatis menggunakan basis data
                template dalil lokal sebagai cadangan (<em>fallback</em>). Pengguna disarankan
                selalu meninjau kembali kesesuaian dalil sebelum mempublikasikan konten.
              </li>
            </ul>
          </section>

          {/* 6. Pengiriman Data ke Layanan Pihak Ketiga */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <Share2 className="w-5 h-5 text-humaira-goldDark shrink-0" />
              <span>6. Transmisi Data ke Layanan Pihak Ketiga</span>
            </h2>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Dalam operasional fitur-fiturnya, aplikasi mengirimkan data yang relevan ke
              penyedia layanan pihak ketiga yang memang diintegrasikan, yaitu:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-sm text-humaira-plumMuted">
              <li>
                <strong className="text-humaira-plum">Google LLC (YouTube Data API v3 &amp; OAuth 2.0):</strong>{" "}
                menerima token otorisasi, metadata video, dan berkas video saat pengguna
                melakukan unggah nyata ke YouTube (termasuk pengiriman potongan video langsung
                dari peramban ke URL sesi <em>Resumable Upload</em> resmi Google).
              </li>
              <li>
                <strong className="text-humaira-plum">Google LLC (Gemini API):</strong>{" "}
                menerima teks topik dakwah yang dikirimkan saat pengguna menekan tombol pembuatan
                caption berbasis AI.
              </li>
              <li>
                <strong className="text-humaira-plum">Meta Platforms, Inc. (Instagram Graph API):</strong>{" "}
                menerima URL video publik, caption, dan token akses apabila pengguna
                menjalankan publikasi Instagram Reels non-simulasi.
              </li>
              <li>
                <strong className="text-humaira-plum">Google Fonts &amp; Infrastruktur Hosting:</strong>{" "}
                peramban memuat huruf dari layanan Google Fonts, serta lalu lintas web diproses
                oleh penyedia infrastruktur server/hosting tempat aplikasi dijalankan sesuai
                kebijakan privasi masing-masing penyedia layanan tersebut.
              </li>
            </ul>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Kami hanya mendeskripsikan pemrosesan dan pengiriman data sesuai integrasi yang
              berjalan pada aplikasi; pemrosesan lebih lanjut oleh penyedia layanan pihak
              ketiga (seperti Google, Meta, dan penyedia hosting) tunduk pada kebijakan
              privasi masing-masing penyedia layanan tersebut.
            </p>
          </section>

          {/* 7. Hak Pengguna Mencabut Izin Akses Google */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-humaira-sageDark shrink-0" />
              <span>7. Hak Pengguna untuk Mencabut Izin Akses Google</span>
            </h2>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Anda sebagai pemilik akun Google/YouTube memegang kendali penuh atas izin akses
              yang diberikan kepada Cahaya Humaira dan berhak mencabutnya kapan saja melalui
              langkah berikut:
            </p>
            <div className="bg-humaira-sageLight/60 border border-humaira-sage/40 rounded-2xl p-4 space-y-2 text-sm text-humaira-plum">
              <p className="font-semibold flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-humaira-sageDark" />
                <span>Cara Mencabut Akses Google OAuth:</span>
              </p>
              <ol className="list-decimal pl-5 space-y-1 text-humaira-plumMuted">
                <li>
                  Buka halaman izin keamanan Akun Google Anda di{" "}
                  <a
                    href="https://myaccount.google.com/permissions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-humaira-goldDark underline font-medium hover:text-humaira-plum"
                  >
                    https://myaccount.google.com/permissions
                  </a>
                  .
                </li>
                <li>
                  Cari dan pilih aplikasi terkait (<strong>Cahaya Humaira</strong> / nama proyek
                  OAuth yang terhubung).
                </li>
                <li>
                  Pilih opsi untuk menghapus atau mencabut seluruh akses pihak ketiga.
                </li>
                <li>
                  Secara opsional, hapus juga nilai{" "}
                  <code className="text-xs bg-white px-1.5 py-0.5 rounded">YOUTUBE_REFRESH_TOKEN</code>,{" "}
                  <code className="text-xs bg-white px-1.5 py-0.5 rounded">YOUTUBE_CLIENT_ID</code>, dan{" "}
                  <code className="text-xs bg-white px-1.5 py-0.5 rounded">YOUTUBE_CLIENT_SECRET</code>{" "}
                  dari pengaturan server (Vercel Environment Variables atau <code className="text-xs">.env.local</code>),
                  serta bersihkan data jadwal lokal pada peramban Anda.
                </li>
              </ol>
              <p className="text-xs text-humaira-plumMuted pt-1">
                Setelah izin dicabut, token OAuth yang tersimpan tidak lagi dapat digunakan untuk
                mengakses atau mengunggah konten ke akun YouTube Anda hingga Anda memberikan
                otorisasi ulang.
              </p>
            </div>
          </section>

          {/* 8. Perubahan Kebijakan & Kontak */}
          <section className="space-y-2 border-t border-humaira-gold/20 pt-6">
            <h2 className="text-lg font-bold font-serif text-humaira-plum">
              8. Perubahan Kebijakan &amp; Informasi Pengelola
            </h2>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Kebijakan Privasi ini dapat diperbarui sewaktu-waktu apabila terdapat penyesuaian
              fitur atau kebijakan integrasi API. Untuk pertanyaan terkait pengelolaan aplikasi
              Cahaya Humaira, Anda dapat menghubungi pengelola melalui saluran resmi kanal{" "}
              <a
                href="https://instagram.com/cahayahumaira"
                target="_blank"
                rel="noopener noreferrer"
                className="text-humaira-goldDark underline font-medium hover:text-humaira-plum"
              >
                @cahayahumaira
              </a>
              .
            </p>
          </section>
        </article>
      </main>

      <footer className="mt-auto border-t border-humaira-gold/20 bg-white/80 backdrop-blur-sm py-6 px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-humaira-plumMuted">
          <span className="font-serif font-bold text-humaira-plum">
            Cahaya Humaira &bull; Aplikasi Pengelolaan Konten Dakwah
          </span>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-humaira-plum underline underline-offset-2">
              Beranda
            </Link>
            <Link href="/privacy" className="text-humaira-plum font-semibold underline underline-offset-2">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-humaira-plum underline underline-offset-2">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
