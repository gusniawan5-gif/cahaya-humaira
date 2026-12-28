"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Copy,
  Check,
  BookOpen,
  Hash,
  Send,
  RefreshCw,
  Heart,
  Bookmark,
  Share2,
  AlertTriangle,
  Shield,
  BookMarked,
} from "lucide-react";
import {
  PRESET_THEMES,
  DEFAULT_HASHTAGS,
  generateCustomDakwahCaption,
  VerifiedDalilQuran,
  VerifiedDalilHadith,
} from "@/lib/islamicTemplates";
import { DakwahTheme } from "@/types";

interface ContentGeneratorTabProps {
  onApplyCaptionToEditor: (caption: string, title: string) => void;
}

export default function ContentGeneratorTab({
  onApplyCaptionToEditor,
}: ContentGeneratorTabProps) {
  const [selectedTopic, setSelectedTopic] = useState<string>("Sabar & Keteguhan Hati");
  const [customTopicInput, setCustomTopicInput] = useState<string>("");
  const [targetAudience, setTargetAudience] = useState<string>("Muslimah Jambi");
  const [title, setTitle] = useState<string>("🌸 Menemukan Ketenangan di Tengah Badai Ujian");
  const [caption, setCaption] = useState<string>(
    PRESET_THEMES[0].sampleCaption + "\n\n" + DEFAULT_HASHTAGS.join(" ")
  );
  const [currentDalil, setCurrentDalil] = useState<{
    arabic?: string;
    translation: string;
    source: string;
  }>(PRESET_THEMES[0].dalil);
  const [dalilQuran, setDalilQuran] = useState<VerifiedDalilQuran | null>(null);
  const [dalilHadith, setDalilHadith] = useState<VerifiedDalilHadith | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [appliedNotice, setAppliedNotice] = useState<boolean>(false);
  const [apiWarning, setApiWarning] = useState<string>("");
  const [captionSource, setCaptionSource] = useState<string>("");
  const [verificationNote, setVerificationNote] = useState<string>("");

  // Calculate words and characters
  const wordCount = caption.trim().split(/\s+/).filter(Boolean).length;
  const charCount = caption.length;

  const handleSelectPreset = (theme: DakwahTheme) => {
    setSelectedTopic(theme.name);
    setCustomTopicInput("");
    setTitle(`${theme.emoji} ${theme.name} | Renungan Cahaya Humaira`);
    setCaption(`${theme.sampleCaption}\n\n${DEFAULT_HASHTAGS.join(" ")}`);
    setCurrentDalil(theme.dalil);
    setDalilQuran(null);
    setDalilHadith(null);
    setApiWarning("");
    setCaptionSource("");
    setVerificationNote("");
  };

  const handleGenerate = async () => {
    const finalTopic = customTopicInput.trim() || selectedTopic;
    if (!finalTopic || loading) return;

    setLoading(true);
    setApiWarning("");
    setCaptionSource("");
    setVerificationNote("");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch("/api/generate-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          topic: finalTopic,
          subAudience: targetAudience,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTitle(data.title || `🌸 Hikmah ${finalTopic} | Cahaya Humaira`);
        setCaption(data.caption);
        if (data.dalil) {
          setCurrentDalil(data.dalil);
        }
        if (data.dalilQuran) {
          setDalilQuran(data.dalilQuran);
        }
        if (data.dalilHadith) {
          setDalilHadith(data.dalilHadith);
        }
        if (data.warning) {
          setApiWarning(data.warning);
        }
        if (data.source) {
          setCaptionSource(data.source);
        }
        if (data.verificationNote) {
          setVerificationNote(data.verificationNote);
        }
      } else {
        // Fallback lokal
        const localResult = generateCustomDakwahCaption(
          finalTopic,
          targetAudience || "Saudaraku seiman"
        );
        setTitle(localResult.title);
        setCaption(localResult.caption + "\n\n" + DEFAULT_HASHTAGS.join(" "));
        setCurrentDalil(localResult.dalil);
        setDalilQuran(localResult.dalilQuran);
        setDalilHadith(localResult.dalilHadith);
        setCaptionSource("fallback");
        setApiWarning(
          "Server tidak merespons. Caption dibuat dari basis data dalil terverifikasi."
        );
      }
    } catch (err: any) {
      const isAbort = err?.name === "AbortError";
      console.error("Generator error:", isAbort ? "Request timeout" : err);
      const localResult = generateCustomDakwahCaption(
        finalTopic,
        targetAudience || "Saudaraku seiman"
      );
      setTitle(localResult.title);
      setCaption(localResult.caption + "\n\n" + DEFAULT_HASHTAGS.join(" "));
      setCurrentDalil(localResult.dalil);
      setDalilQuran(localResult.dalilQuran);
      setDalilHadith(localResult.dalilHadith);
      setCaptionSource("fallback");
      setApiWarning(
        isAbort
          ? "Waktu tunggu server habis (20 detik). Caption dibuat dari basis data dalil terverifikasi."
          : "Koneksi ke server gagal. Caption dibuat dari basis data dalil terverifikasi."
      );
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleApply = () => {
    onApplyCaptionToEditor(caption, title);
    setAppliedNotice(true);
    setTimeout(() => setAppliedNotice(false), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-humaira-pinkLight via-humaira-cream to-humaira-goldLight/30 rounded-3xl p-6 sm:p-7 border border-humaira-gold/30 shadow-soft">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-humaira-gold/30 text-xs font-semibold text-humaira-goldDark mb-2">
              <Sparkles className="w-3.5 h-3.5 text-humaira-gold" />
              <span>AI &amp; Curated Dakwah Engine</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-humaira-plum">
              Generator Konten Ceramah
            </h2>
            <p className="text-xs sm:text-sm text-humaira-plumMuted mt-1 max-w-2xl leading-relaxed">
              Hasilkan caption dakwah lengkap dengan dalil Al-Qur&apos;an dan
              Sunnah yang relevan, berdasarkan pemahaman Salafus Shalih.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-humaira-sageLight text-humaira-sageDark text-xs font-bold border border-humaira-sage/30 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 inline" />
              Dalil Terverifikasi
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form & Dalil Reference */}
        <div className="lg:col-span-5 space-y-5">
          {/* Preset Topics Card */}
          <div className="bg-white rounded-3xl p-5 border border-humaira-gold/30 shadow-soft">
            <h3 className="text-sm font-bold text-humaira-plum flex items-center gap-2 mb-3">
              <Bookmark className="w-4 h-4 text-humaira-goldDark" />
              <span>Pilih Tema Siap Pakai (Preset Rekomendasi)</span>
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {PRESET_THEMES.map((theme) => {
                const isSelected =
                  selectedTopic === theme.name && !customTopicInput;
                return (
                  <button
                    key={theme.id}
                    onClick={() => handleSelectPreset(theme)}
                    className={`text-left p-3 rounded-2xl border transition-all text-xs flex flex-col justify-between ${
                      isSelected
                        ? "bg-humaira-pinkLight border-humaira-pinkDark shadow-sm font-bold text-humaira-plum"
                        : "bg-humaira-cream/50 border-humaira-gold/15 hover:bg-humaira-cream text-humaira-plumMuted"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-base">{theme.emoji}</span>
                      <span className="font-semibold truncate">
                        {theme.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-humaira-plumMuted/80 line-clamp-1">
                      {theme.dalil.source}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Topic Generator Input */}
          <div className="bg-white rounded-3xl p-5 border border-humaira-gold/30 shadow-soft space-y-4">
            <h3 className="text-sm font-bold text-humaira-plum flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-humaira-gold" />
              <span>Atau Tulis Tema Kustom Anda</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-humaira-plumMuted mb-1.5">
                Tema / Topik Ceramah:
              </label>
              <input
                type="text"
                value={customTopicInput}
                onChange={(e) => setCustomTopicInput(e.target.value)}
                placeholder="Contoh: Keutamaan Sabar, Bahaya Ghibah, Menuntut Ilmu..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-humaira-gold/30 bg-humaira-cream/30 text-sm focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 text-humaira-plum"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-humaira-plumMuted mb-1.5">
                Target Audiens / Wilayah:
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="Muslimah Jambi / Ibu Muda / Pejuang Hijrah"
                className="w-full px-3.5 py-2 rounded-xl border border-humaira-gold/30 bg-humaira-cream/30 text-xs focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 text-humaira-plum"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-humaira-gold to-humaira-goldDark text-white font-bold text-sm shadow-md hover:shadow-glow transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Mencari Dalil &amp; Menyusun Caption...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Caption + Dalil Relevan</span>
                </>
              )}
            </button>

            {apiWarning && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800 text-center">
                ⚠️ {apiWarning}
              </div>
            )}

            {/* Source Indicator */}
            {captionSource && (
              <div
                className={`p-2 rounded-xl text-xs font-semibold text-center ${
                  captionSource === "gemini"
                    ? "bg-blue-50 border border-blue-200 text-blue-800"
                    : "bg-humaira-cream border border-humaira-gold/30 text-humaira-plumMuted"
                }`}
              >
                {captionSource === "gemini"
                  ? "✨ Caption dihasilkan oleh Gemini AI"
                  : "📚 Caption dari basis data dalil terverifikasi"}
              </div>
            )}
          </div>

          {/* ═══ Dalil Al-Qur'an Card ═══ */}
          {dalilQuran && (
            <div className="bg-emerald-50/60 rounded-3xl p-5 border border-emerald-200/50 shadow-soft">
              <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold mb-3">
                <BookOpen className="w-4 h-4" />
                <span>Dalil Al-Qur&apos;an</span>
                <span className="ml-auto px-2 py-0.5 rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                  {dalilQuran.source}
                </span>
              </div>
              <p className="font-serif text-sm text-humaira-plum leading-relaxed text-right mb-2 italic">
                {dalilQuran.arabic}
              </p>
              <p className="text-xs text-humaira-plum leading-relaxed italic">
                &ldquo;{dalilQuran.translation}&rdquo;
              </p>
            </div>
          )}

          {/* ═══ Dalil Sunnah Card ═══ */}
          {dalilHadith && (
            <div className="bg-amber-50/60 rounded-3xl p-5 border border-amber-200/50 shadow-soft">
              <div className="flex items-center gap-2 text-amber-800 text-xs font-bold mb-3">
                <BookMarked className="w-4 h-4" />
                <span>Dalil Sunnah</span>
                <span className="ml-auto px-2 py-0.5 rounded-full bg-amber-100 text-[10px] font-bold text-amber-700 border border-amber-200">
                  {dalilHadith.derajat}
                </span>
              </div>
              {dalilHadith.arabic && (
                <p className="font-serif text-sm text-humaira-plum leading-relaxed text-right mb-2 italic">
                  {dalilHadith.arabic}
                </p>
              )}
              <p className="text-xs text-humaira-plum leading-relaxed italic">
                &ldquo;{dalilHadith.translation}&rdquo;
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <span className="px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold text-amber-800 border border-amber-200/50">
                  📖 {dalilHadith.kitab}
                </span>
                {dalilHadith.nomorHadis && (
                  <span className="px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold text-amber-800 border border-amber-200/50">
                    No. {dalilHadith.nomorHadis}
                  </span>
                )}
                {dalilHadith.mukharrij && (
                  <span className="px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold text-amber-700 border border-amber-200/50">
                    {dalilHadith.mukharrij}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Legacy single dalil card — tampil jika tidak ada dalil pair */}
          {!dalilQuran && !dalilHadith && currentDalil && (
            <div className="bg-humaira-sageLight/50 rounded-3xl p-5 border border-humaira-sage/30 shadow-soft">
              <div className="flex items-center gap-2 text-humaira-sageDark text-xs font-bold mb-2">
                <BookOpen className="w-4 h-4" />
                <span>Dalil Al-Qur&apos;an / Hadits Shahih Terpilih:</span>
              </div>
              {currentDalil.arabic && (
                <p className="font-serif text-sm text-humaira-plum leading-relaxed text-right dir-rtl mb-2 italic">
                  {currentDalil.arabic}
                </p>
              )}
              <p className="text-xs text-humaira-plum leading-relaxed italic">
                &ldquo;{currentDalil.translation}&rdquo;
              </p>
              <span className="inline-block mt-2 text-[11px] font-bold text-humaira-sageDark bg-white/80 px-2.5 py-0.5 rounded-full border border-humaira-sage/20">
                {currentDalil.source}
              </span>
            </div>
          )}

          {/* Verification Note */}
          {verificationNote && (
            <div className="p-3 rounded-2xl bg-blue-50/60 border border-blue-200/50 text-xs text-blue-800 leading-relaxed">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                <span>{verificationNote}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Caption Editor & Inspector */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-humaira-gold/30 shadow-soft space-y-4">
            {/* Header of Editor */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-humaira-gold/15">
              <div>
                <span className="text-[11px] font-bold text-humaira-goldDark uppercase tracking-wider">
                  Hasil Siap Posting &amp; Edit
                </span>
                <h3 className="text-base font-bold font-serif text-humaira-plum">
                  Pratinjau &amp; Editor Caption Dakwah
                </h3>
              </div>

              {/* Counters */}
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span
                  className={`px-2.5 py-1 rounded-full ${
                    wordCount >= 130 && wordCount <= 220
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-humaira-cream text-humaira-plumMuted"
                  }`}
                >
                  {wordCount} Kata
                </span>
                <span className="px-2.5 py-1 rounded-full bg-humaira-cream text-humaira-plumMuted">
                  {charCount} Karakter
                </span>
              </div>
            </div>

            {/* Title field */}
            <div>
              <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                Judul Video / Headline Reels &amp; YouTube:
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-humaira-gold/30 text-sm font-bold text-humaira-plum bg-humaira-cream/30 focus:outline-none focus:ring-2 focus:ring-humaira-gold/40"
              />
            </div>

            {/* Caption Textarea */}
            <div>
              <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                Isi Caption (Dapat diedit bebas):
              </label>
              <textarea
                rows={16}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full p-4 rounded-2xl border border-humaira-gold/30 text-sm leading-relaxed text-humaira-plum bg-humaira-cream/20 focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 font-sans"
                placeholder="Caption dakwah akan tampil di sini..."
              />
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-humaira-cream border border-humaira-gold/30 text-humaira-plum text-xs font-bold hover:bg-humaira-creamDark transition-all active:scale-95 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">
                      Tersalin ke Clipboard!
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-humaira-goldDark" />
                    <span>Salin Teks Caption</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleApply}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-humaira-pinkDark text-white text-xs font-bold shadow-md hover:bg-humaira-pinkDark/90 transition-all active:scale-95 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Gunakan di Editor Video &rarr;</span>
                </button>
              </div>
            </div>

            {appliedNotice && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 text-center animate-fade-in">
                ✨ Berhasil dikirim ke Editor Video! Silakan lanjut ke tab
                Upload &amp; Editor Video.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
