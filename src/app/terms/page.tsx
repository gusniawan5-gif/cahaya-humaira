import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import {
  FileText,
  CheckCircle2,
  Youtube,
  Sparkles,
  ShieldAlert,
  UserX,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Syarat dan Ketentuan (Terms of Service) | Cahaya Humaira",
  description:
    "Syarat dan Ketentuan penggunaan aplikasi pengelolaan konten dakwah Cahaya Humaira, integrasi Google OAuth YouTube, dan Gemini AI.",
};

export default function TermsOfServicePage() {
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
            href="/privacy"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/80 border border-humaira-gold/25 text-xs sm:text-sm font-medium text-humaira-plumMuted hover:text-humaira-plum hover:bg-white transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-humaira-goldDark" />
            <span>Lihat Kebijakan Privasi</span>
          </Link>
        </div>

        <article className="islamic-card rounded-3xl p-6 sm:p-10 space-y-8">
          {/* Header Dokumen */}
          <header className="border-b border-humaira-gold/25 pb-6 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-humaira-goldLight text-humaira-goldDark border border-humaira-gold/40 text-xs font-semibold">
              <FileText className="w-4 h-4" />
              <span>Dokumen Publik &bull; Terms of Service</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-humaira-plum">
              Syarat dan Ketentuan Cahaya Humaira
            </h1>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Dengan mengakses atau menggunakan aplikasi{" "}
              <strong className="text-humaira-plum">Cahaya Humaira</strong>, Anda menyetujui
              Syarat dan Ketentuan di bawah ini. Halaman ini tersedia secara publik dan dapat
              dibuka tanpa login.
            </p>
            <p className="text-xs text-humaira-plumMuted">
              Terakhir diperbarui: <span className="font-semibold text-humaira-plum">{updatedDate}</span>
            </p>
          </header>

          {/* 1. Ruang Lingkup Layanan */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-humaira-sageDark shrink-0" />
              <span>1. Ruang Lingkup Layanan Cahaya Humaira</span>
            </h2>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Cahaya Humaira merupakan aplikasi pengelolaan konten dakwah Islami yang
              menyediakan alat bantu untuk menyiapkan naskah caption dakwah, membuat thumbnail
              video vertikal (9:16), mencatat jadwal publikasi lokal di peramban, serta
              mengunggah konten video ke channel YouTube (melalui YouTube Data API v3) dan
              Instagram Reels (melalui Meta/Instagram Graph API) bagi akun yang telah
              dikonfigurasi dan diotorisasi.
            </p>
          </section>

          {/* 2. Penggunaan Google OAuth & Layanan YouTube */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <Youtube className="w-5 h-5 text-red-600 shrink-0" />
              <span>2. Ketentuan Integrasi Google OAuth &amp; YouTube</span>
            </h2>
            <ul className="list-disc pl-6 space-y-1.5 text-sm text-humaira-plumMuted leading-relaxed">
              <li>
                Penggunaan fitur unggah nyata ke YouTube memerlukan otorisasi resmi melalui{" "}
                <strong className="text-humaira-plum">Google OAuth 2.0</strong> dengan ruang
                lingkup akses <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">youtube.upload</code>{" "}
                dan <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">youtube.readonly</code>.
              </li>
              <li>
                Anda menyatakan bahwa Anda adalah pemilik yang sah atau pengelola yang
                memiliki izin atas channel YouTube serta akun media sosial yang dihubungkan.
              </li>
              <li>
                Anda wajib mematuhi Ketentuan Layanan YouTube (
                <a
                  href="https://www.youtube.com/t/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-humaira-goldDark underline hover:text-humaira-plum"
                >
                  YouTube Terms of Service
                </a>
                ), Pedoman Komunitas YouTube, serta kebijakan API pihak ketiga yang berlaku.
              </li>
              <li>
                Token OAuth dan kredensial API yang disimpan di konfigurasi server hanya
                digunakan untuk menjalankan unggahan dan pengelolaan konten sebagaimana
                diinstruksikan oleh pengguna/administrator aplikasi.
              </li>
            </ul>
          </section>

          {/* 3. Penggunaan Gemini AI & Tanggung Jawab Konten */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-humaira-goldDark shrink-0" />
              <span>3. Penggunaan Gemini AI untuk Metadata &amp; Caption</span>
            </h2>
            <ul className="list-disc pl-6 space-y-1.5 text-sm text-humaira-plumMuted leading-relaxed">
              <li>
                Fitur Generator Konten memanfaatkan{" "}
                <strong className="text-humaira-plum">Google Gemini AI</strong> (dan cadangan
                template dalil lokal apabila Gemini tidak tersedia atau tidak lolos pemeriksaan
                struktur) untuk membantu menyusun draf caption dakwah, judul, serta metadata
                pendukung.
              </li>
              <li>
                Hasil yang dibuat oleh AI bersifat sebagai draf alat bantu. Pengguna
                bertanggung jawab penuh untuk memeriksa kebenaran isi, teks Arab, terjemahan,
                rujukan ayat Al-Qur&apos;an maupun derajat hadis, serta kepatuhan konten
                terhadap hukum dan etika sebelum mempublikasikannya.
              </li>
              <li>
                Pengguna dilarang memanfaatkan aplikasi atau generator konten untuk membuat
                atau menyebarkan konten yang melanggar hukum, mengandung ujaran kebencian,
                penipuan, spam, atau melanggar hak kekayaan intelektual pihak lain.
              </li>
            </ul>
          </section>

          {/* 4. Penyimpanan Data & Keamanan Akses */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-humaira-goldDark shrink-0" />
              <span>4. Keamanan Kredensial &amp; Penyimpanan Lokal</span>
            </h2>
            <ul className="list-disc pl-6 space-y-1.5 text-sm text-humaira-plumMuted leading-relaxed">
              <li>
                Kredensial OAuth dan kunci API rahasia dikonfigurasi melalui variabel
                lingkungan server (<em>Environment Variables</em>) dan tidak diekspos dalam
                bentuk nilai mentah ke antarmuka peramban.
              </li>
              <li>
                Administrator yang mengelola server/hosting bertanggung jawab menjaga
                kerahasiaan <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">ADMIN_SECRET</code>,
                akses dashboard hosting (seperti Vercel), serta kredensial Google/Meta/Gemini.
              </li>
              <li>
                Jadwal konten yang dibuat di aplikasi disimpan secara lokal pada{" "}
                <code className="text-xs bg-humaira-cream px-1.5 py-0.5 rounded">localStorage</code>{" "}
                peramban Anda; pembersihan cache/data peramban dapat menghapus daftar jadwal
                tersebut.
              </li>
            </ul>
          </section>

          {/* 5. Hak Mencabut Akses & Penghentian Penggunaan */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-humaira-plum flex items-center gap-2">
              <UserX className="w-5 h-5 text-red-600 shrink-0" />
              <span>5. Pencabutan Izin Akses Google &amp; Penghentian Layanan</span>
            </h2>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Pengguna berhak menghentikan penggunaan aplikasi dan mencabut izin akses Google
              OAuth kapan saja melalui halaman pengaturan izin Akun Google di{" "}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-humaira-goldDark underline font-medium hover:text-humaira-plum"
              >
                https://myaccount.google.com/permissions
              </a>{" "}
              serta menghapus kredensial terkait dari konfigurasi server.
            </p>
          </section>

          {/* 6. Batasan Tanggung Jawab */}
          <section className="space-y-2 border-t border-humaira-gold/20 pt-6">
            <h2 className="text-lg font-bold font-serif text-humaira-plum">
              6. Batasan Tanggung Jawab &amp; Pembaruan Ketentuan
            </h2>
            <p className="text-sm text-humaira-plumMuted leading-relaxed">
              Aplikasi Cahaya Humaira disediakan sebagaimana adanya (&ldquo;<em>as is</em>&rdquo;).
              Ketersediaan fitur unggah dan generator AI bergantung pada ketersediaan layanan
              pihak ketiga terkait (Google/YouTube API, Gemini API, dan Meta Graph API) serta
              konfigurasi server pengelola. Untuk detail lebih lanjut mengenai pengelolaan
              data dan token OAuth, silakan baca{" "}
              <Link
                href="/privacy"
                className="text-humaira-goldDark underline font-medium hover:text-humaira-plum"
              >
                Kebijakan Privasi (Privacy Policy)
              </Link>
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
            <Link href="/privacy" className="hover:text-humaira-plum underline underline-offset-2">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-humaira-plum font-semibold underline underline-offset-2">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
