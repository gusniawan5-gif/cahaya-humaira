import { NextRequest, NextResponse } from "next/server";
import {
  generateCustomDakwahCaption,
  findRelevantDalilPair,
  DEFAULT_HASHTAGS,
} from "@/lib/islamicTemplates";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { topic } = body;

    if (!topic || typeof topic !== "string") {
      return NextResponse.json(
        { error: "Tema ceramah harus diisi" },
        { status: 400 }
      );
    }

    // SECURITY: Only use server-side environment variable
    const geminiKey = process.env.GEMINI_API_KEY || "";

    if (geminiKey) {
      // ── Gunakan Gemini AI ──────────────────────────────────────────────
      const promptText = `Kamu adalah penyusun konten dakwah untuk akun "Cahaya Humaira".
Buat caption dakwah tentang tema: "${topic}".

═══ FORMAT WAJIB (ikuti persis) ═══

Bismillahirrahmanirrahim.
Assalamu'alaikum warahmatullahi wabarakatuh.

[Paragraf penjelasan tema "${topic}" sekitar 60-80 kata, bahasa santun, hangat, dan menyentuh hati. Sapaan: "Saudaraku seiman yang dirahmati Allah".]

Dalil Al-Qur'an:
[Teks Arab ayat Al-Qur'an]
"[Terjemahan bahasa Indonesia]" (QS. [Nama Surah]: [Nomor Ayat])

Dalil Sunnah:
[Teks Arab hadis jika tersedia]
Rasulullah ﷺ bersabda: "[Terjemahan bahasa Indonesia]" (HR. [Nama Kitab] no. [Nomor Hadis], [Derajat: Sahih/Hasan])

Penjelasan:
[Penjelasan singkat 2-3 kalimat tentang hubungan dalil-dalil di atas dengan tema "${topic}", berdasarkan pemahaman para sahabat Nabi ﷺ dan ulama Ahlus Sunnah.]

[Kalimat penutup singkat yang mengajak amal.]

Barakallahu fiikum.

═══ INSTRUKSI PEMILIHAN DALIL ═══

1. Dalil Al-Qur'an:
   - Pilih ayat yang BENAR-BENAR berkaitan langsung dengan tema "${topic}".
   - Tulis teks Arab yang benar (bukan karangan).
   - Cantumkan nama surah dan nomor ayat yang tepat.
   - Tulis terjemahan bahasa Indonesia yang akurat.

2. Dalil Sunnah:
   - Pilih hadis yang BENAR-BENAR berkaitan dengan tema "${topic}".
   - Utamakan hadis sahih atau hasan.
   - Cantumkan nama kitab hadis (Bukhari, Muslim, Tirmidzi, Abu Dawud, dll).
   - Cantumkan nomor hadis HANYA jika benar-benar yakin dengan nomornya.
   - Jika tidak yakin dengan nomor hadis, tulis nama kitab dan perawi saja tanpa nomor.
   - Cantumkan derajat hadis (Sahih/Hasan).
   - Tulis teks Arab hadis jika tersedia dan terverifikasi.

3. Penjelasan:
   - Ikuti pemahaman para sahabat, tabi'in, dan ulama Ahlus Sunnah.
   - Jika mengutip tafsir, sebutkan nama mufassir jika bisa diverifikasi.
   - Jangan membuat penafsiran bebas yang bertentangan dengan pemahaman Salafus Shalih.

═══ LARANGAN KERAS ═══

- JANGAN mengarang teks Arab Al-Qur'an atau hadis.
- JANGAN mengarang nomor ayat, nomor hadis, atau status kesahihan yang tidak yakin.
- JANGAN gunakan QS. At-Talaq: 2-3 kecuali topiknya memang tentang talak.
- JANGAN menyebut nama sahabat atau ulama tanpa dasar yang jelas.
- JANGAN menampilkan hadis daif sebagai sahih.
- Jika tidak yakin dengan sebuah dalil spesifik, pilih dalil lain yang lebih masyhur dan pasti kebenarannya.
- Jika teks Arab hadis tidak dapat diverifikasi, boleh tidak menyertakan teks Arab-nya, cukup terjemahan dan sumber.

═══ TARGET ═══
- Total caption sekitar 150-200 kata (termasuk pembuka dan penutup).
- JANGAN menambahkan hashtag.
- Bahasa Indonesia yang baik dan benar.`;

      const GEMINI_MODEL = "gemini-3.8-flash";

      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiKey,
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 1500,
              },
            }),
          }
        );

        const geminiData = await geminiRes.json();

        // Handle API-level errors
        if (!geminiRes.ok || geminiData.error) {
          const errMsg = geminiData.error?.message || "Gemini API error";
          console.error("[generate-caption] Gemini error:", errMsg);
          throw new Error(errMsg);
        }

        const generatedText =
          geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "";

        if (!generatedText) {
          throw new Error("Gemini mengembalikan teks kosong.");
        }

        // Tambahkan hashtag
        const captionWithHashtags =
          generatedText.trim() + "\n\n" + DEFAULT_HASHTAGS.join(" ");

        // Ambil dalil dari database lokal sebagai referensi sidebar
        const localPair = findRelevantDalilPair(topic);

        return NextResponse.json({
          caption: captionWithHashtags,
          title: `🌸 ${topic} | Cahaya Humaira`,
          source: "gemini",
          dalilQuran: localPair.quran,
          dalilHadith: localPair.hadith,
          verificationNote:
            "Caption dihasilkan oleh Gemini AI. Dalil di sidebar berasal dari database terverifikasi. Silakan periksa kembali referensi dalil dalam caption sebelum digunakan.",
        });
      } catch (geminiErr: any) {
        // Gemini gagal → fallback lokal
        console.warn(
          "[generate-caption] Gemini gagal, beralih ke fallback lokal:",
          geminiErr?.message
        );

        const fallback = generateCustomDakwahCaption(topic);
        return NextResponse.json({
          caption: fallback.caption + "\n\n" + DEFAULT_HASHTAGS.join(" "),
          title: fallback.title,
          dalil: fallback.dalil,
          dalilQuran: fallback.dalilQuran,
          dalilHadith: fallback.dalilHadith,
          source: "fallback",
          warning:
            "Gemini API tidak tersedia. Caption dibuat dari basis data dalil terverifikasi.",
        });
      }
    } else {
      // ── Tidak ada API key → fallback lokal ──────────────────────────────
      const fallback = generateCustomDakwahCaption(topic);
      return NextResponse.json({
        caption: fallback.caption + "\n\n" + DEFAULT_HASHTAGS.join(" "),
        title: fallback.title,
        dalil: fallback.dalil,
        dalilQuran: fallback.dalilQuran,
        dalilHadith: fallback.dalilHadith,
        source: "fallback",
        warning:
          "GEMINI_API_KEY belum dikonfigurasi. Caption dibuat dari basis data dalil terverifikasi.",
      });
    }
  } catch (err: any) {
    return NextResponse.json(
      {
        error: "Server error",
        details: err?.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}
