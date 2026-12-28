import { NextRequest, NextResponse } from "next/server";
import { resolveGeminiApiKey } from "@/lib/env";
import {
  generateCustomDakwahCaption,
  findRelevantDalilPair,
  DEFAULT_HASHTAGS,
} from "@/lib/islamicTemplates";

const GEMINI_MODEL = "gemini-3.8-flash";
const GEMINI_TIMEOUT_MS = 15000;

const STOPWORDS = new Set([
  "dan",
  "yang",
  "di",
  "ke",
  "dari",
  "untuk",
  "tentang",
  "dalam",
  "pada",
  "kepada",
  "dengan",
  "bagi",
  "atas",
  "serta",
  "atau",
  "terbaik",
  "utama",
  "keutamaan",
  "bahaya",
  "cara",
  "pentingnya",
]);

function extractTopicKeywords(topic: string): string[] {
  const words = topic
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));

  if (words.length > 0) return Array.from(new Set(words));

  // Fallback bila semua kata termasuk stopword
  return topic
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

interface ValidationResult {
  valid: boolean;
  reason?: string;
}

function validateGeminiCaption(
  text: string,
  topic: string,
  finishReason?: string
): ValidationResult {
  if (!text || text.trim().length < 120) {
    return { valid: false, reason: "Output Gemini terlalu pendek atau kosong." };
  }

  if (finishReason === "MAX_TOKENS") {
    return { valid: false, reason: "Output Gemini terpotong (MAX_TOKENS)." };
  }

  const lower = text.toLowerCase();

  if (
    lower.includes("belum dapat diverifikasi") ||
    lower.includes("tidak dapat diverifikasi")
  ) {
    return {
      valid: false,
      reason: "Gemini menyatakan dalil belum dapat diverifikasi.",
    };
  }

  // 1. Pembuka & Penutup wajib
  if (!lower.includes("bismillah")) {
    return { valid: false, reason: "Tidak terdapat pembuka Bismillah." };
  }
  if (!/assalamu['’]?alaikum/i.test(text)) {
    return { valid: false, reason: "Tidak terdapat salam pembuka." };
  }
  if (!/barakallahu\s+fiikum/i.test(text)) {
    return { valid: false, reason: "Tidak terdapat penutup Barakallahu fiikum." };
  }

  // 2. Dalil Al-Qur'an: label, teks Arab, & referensi QS. Surah: Ayat
  const hasQuranLabel = /dalil\s+al-?qur['’]?an/i.test(text);
  const hasArabicScript = /[\u0600-\u06FF]{8,}/.test(text);
  const hasQuranRef = /\bQS\.?\s+[A-Za-z'\-`\s]+:\s*\d+(?:\s*[-–]\s*\d+)?/i.test(
    text
  );
  if (!hasQuranLabel || !hasArabicScript || !hasQuranRef) {
    return {
      valid: false,
      reason:
        "Bagian Dalil Al-Qur'an tidak lengkap (harus memuat teks Arab dan referensi QS. Surah: Ayat).",
    };
  }

  // 3. Dalil Sunnah: label, perawi/kitab HR., & derajat Sahih/Hasan
  const hasSunnahLabel = /dalil\s+sunnah|hadis|hadits/i.test(text);
  const hasHadithRef = /\bHR\.?\s+[A-Za-z'\-\s]+/i.test(text);
  const hasHadithGrade = /\b(sahih|shahih|hasan)\b/i.test(text);
  if (!hasSunnahLabel || !hasHadithRef || !hasHadithGrade) {
    return {
      valid: false,
      reason:
        "Bagian Dalil Sunnah tidak lengkap (harus memuat sumber HR. dan derajat Sahih/Hasan).",
    };
  }

  // 4. Penjelasan hubungan dalil dengan tema
  const hasExplanation = /penjelasan\s*:/i.test(text);
  if (!hasExplanation) {
    return { valid: false, reason: "Tidak terdapat bagian Penjelasan." };
  }

  // 5. Kesesuaian tema pada isi caption
  const keywords = extractTopicKeywords(topic);
  if (keywords.length > 0) {
    const matchedCount = keywords.filter((kw) => lower.includes(kw)).length;
    const minRequired = Math.max(1, Math.ceil(keywords.length / 2));
    if (matchedCount < minRequired) {
      return {
        valid: false,
        reason: `Isi caption tidak cukup membahas tema "${topic}".`,
      };
    }
  }

  return { valid: true };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { topic } = body;

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return NextResponse.json(
        { error: "Tema ceramah harus diisi" },
        { status: 400 }
      );
    }

    const cleanTopic = topic.trim();

    // SECURITY: Only use server-side environment variable (GEMINI_API_KEY, then GOOGLE_GENERATIVE_AI_API_KEY)
    const { apiKey: geminiKey } = resolveGeminiApiKey();

    if (geminiKey) {
      const promptText = `Kamu adalah penyusun konten dakwah untuk akun "Cahaya Humaira".
Susun caption dakwah yang SEPENUHNYA membahas tema berikut: "${cleanTopic}".

ATURAN UTAMA:
- Fokus seluruh isi caption HANYA pada tema "${cleanTopic}".
- JANGAN mengalihkan pembahasan ke topik umum lain (seperti menuntut ilmu atau topik lain) kecuali memang diminta di tema "${cleanTopic}".

═══ FORMAT WAJIB (IKUTI PERSIS) ═══

Bismillahirrahmanirrahim.
Assalamu'alaikum warahmatullahi wabarakatuh.

[Paragraf pembuka 50-70 kata yang khusus membahas makna dan keutamaan "${cleanTopic}" dengan sapaan "Saudaraku seiman yang dirahmati Allah".]

Dalil Al-Qur'an:
[Teks Arab ayat Al-Qur'an yang benar dan berkaitan langsung dengan "${cleanTopic}"]
"[Terjemahan bahasa Indonesia]" (QS. [Nama Surah]: [Nomor Ayat])

Dalil Sunnah:
[Teks Arab hadis sahih/hasan jika terverifikasi, atau langsung sabda Nabi]
Rasulullah ﷺ bersabda: "[Terjemahan bahasa Indonesia]" (HR. [Nama Kitab], [Nomor Hadis jika pasti], [Derajat: Sahih/Hasan])

Penjelasan:
[2-3 kalimat yang menjelaskan hubungan langsung kedua dalil di atas dengan tema "${cleanTopic}" berdasarkan pemahaman para sahabat Nabi ﷺ dan ulama Ahlus Sunnah.]

[1 kalimat ajakan amal terkait "${cleanTopic}".]

Barakallahu fiikum.

═══ ATURAN DALIL & MANHAJ ═══
- Pilih ayat Al-Qur'an dan hadis sahih/hasan yang BENAR-BENAR berkaitan dengan "${cleanTopic}".
- JANGAN pernah mengarang teks Arab, terjemahan, nama surah, nomor ayat, nomor hadis, kitab, perawi, atau derajat hadis.
- Jika nomor hadis tidak dapat dipastikan, cantumkan nama kitab/perawi dan derajatnya tanpa mengarang nomor.
- JANGAN gunakan QS. At-Talaq: 2-3 kecuali tema membahas talak/takwa keluar dari kesulitan secara khusus.
- JANGAN tampilkan hadis daif sebagai sahih.
- Jika tidak ada dalil yang dapat dipastikan untuk tema tersebut, tulis: "Dalil belum dapat diverifikasi."
- Total panjang sekitar 150-220 kata. JANGAN tambahkan hashtag.`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiKey,
            },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 2500,
                thinkingConfig: {
                  thinkingLevel: "low",
                },
              },
            }),
          }
        );

        const geminiData = await geminiRes.json();

        if (!geminiRes.ok || geminiData.error) {
          const errMsg = geminiData.error?.message || "Gemini API error";
          console.error("[generate-caption] Gemini API error:", errMsg);
          throw new Error(errMsg);
        }

        const candidate = geminiData.candidates?.[0];
        const parts: Array<{ text?: string; thought?: boolean }> =
          candidate?.content?.parts || [];
        const generatedText = parts
          .filter((p) => !p.thought && typeof p.text === "string")
          .map((p) => p.text)
          .join("\n")
          .trim();

        const validation = validateGeminiCaption(
          generatedText,
          cleanTopic,
          candidate?.finishReason
        );

        if (!validation.valid) {
          console.warn(
            "[generate-caption] Validasi output Gemini gagal:",
            validation.reason
          );
          throw new Error(validation.reason || "Respons Gemini tidak memenuhi standar.");
        }

        const captionWithHashtags =
          generatedText + "\n\n" + DEFAULT_HASHTAGS.join(" ");

        const localPair = findRelevantDalilPair(cleanTopic);

        return NextResponse.json({
          caption: captionWithHashtags,
          title: `🌸 ${cleanTopic} | Cahaya Humaira`,
          source: "gemini",
          dalilQuran: localPair.quran,
          dalilHadith: localPair.hadith,
          verificationNote:
            "Caption dihasilkan oleh Gemini AI dan telah lolos pemeriksaan struktur & tema. Silakan periksa kembali referensi dalil sebelum memposting.",
        });
      } catch (geminiErr: any) {
        const isAbort = geminiErr?.name === "AbortError";
        console.warn(
          "[generate-caption] Beralih ke fallback lokal:",
          isAbort ? "Request Gemini timeout" : geminiErr?.message || "Unknown error"
        );

        const fallback = generateCustomDakwahCaption(cleanTopic);
        return NextResponse.json({
          caption: fallback.caption + "\n\n" + DEFAULT_HASHTAGS.join(" "),
          title: fallback.title,
          dalil: fallback.dalil,
          dalilQuran: fallback.dalilQuran,
          dalilHadith: fallback.dalilHadith,
          source: "fallback",
          warning: isAbort
            ? "Waktu tunggu Gemini API habis. Caption dibuat dari basis data dalil terverifikasi."
            : "Respons Gemini belum memenuhi kelengkapan dalil/tema atau API sedang bermasalah. Caption dibuat dari basis data dalil terverifikasi.",
        });
      } finally {
        clearTimeout(timeoutId);
      }
    } else {
      const fallback = generateCustomDakwahCaption(cleanTopic);
      return NextResponse.json({
        caption: fallback.caption + "\n\n" + DEFAULT_HASHTAGS.join(" "),
        title: fallback.title,
        dalil: fallback.dalil,
        dalilQuran: fallback.dalilQuran,
        dalilHadith: fallback.dalilHadith,
        source: "fallback",
        warning:
          "GEMINI_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY belum dikonfigurasi. Caption dibuat dari basis data dalil terverifikasi.",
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
