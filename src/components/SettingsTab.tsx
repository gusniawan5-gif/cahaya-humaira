"use client";

import React, { useState, useEffect } from "react";
import {
  Key,
  ShieldCheck,
  Instagram,
  Youtube,
  Sparkles,
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  BookOpen,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Lock,
  Cloud,
  Laptop,
  RefreshCw,
  Copy,
  Check,
  Info,
} from "lucide-react";
import { ApiSettings } from "@/types";

interface SettingsTabProps {
  apiSettings: ApiSettings;
  onSaveSettings: (
    settings: ApiSettings,
    adminSecretKey?: string
  ) => Promise<{ success: boolean; message?: string }>;
  onRefreshSettings?: () => Promise<void>;
}

interface EnvVarItem {
  key: string;
  category: "Instagram" | "YouTube" | "AI" | "Security";
  required: boolean;
  description: string;
  maskedVal?: string;
  isConfigured: boolean;
}

export default function SettingsTab({
  apiSettings,
  onSaveSettings,
  onRefreshSettings,
}: SettingsTabProps) {
  // Mode selection: "vercel" or "local"
  // Default to vercel if server is in Vercel/production mode
  const [envMode, setEnvMode] = useState<"vercel" | "local">(
    apiSettings.isVercel ? "vercel" : "local"
  );

  const [formData, setFormData] = useState<ApiSettings>(apiSettings);
  const [adminSecretInput, setAdminSecretInput] = useState<string>("");
  const [newAdminSecretInput, setNewAdminSecretInput] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedVar, setCopiedVar] = useState<string | null>(null);

  // Accordion toggles for tutorial
  const [showVercelTutorial, setShowVercelTutorial] = useState<boolean>(true);
  const [showMetaTutorial, setShowMetaTutorial] = useState<boolean>(false);
  const [showYoutubeTutorial, setShowYoutubeTutorial] = useState<boolean>(false);
  const [showGeminiTutorial, setShowGeminiTutorial] = useState<boolean>(false);

  // Sync mode if apiSettings changes
  useEffect(() => {
    if (apiSettings.isVercel) {
      setEnvMode("vercel");
    }
  }, [apiSettings.isVercel]);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      ...apiSettings,
      // Keep secret inputs clean so user doesn't accidentally save masked text
      instagramAccessToken: "",
      youtubeApiKey: "",
      youtubeClientSecret: "",
      youtubeRefreshToken: "",
      geminiApiKey: "",
    }));
  }, [apiSettings]);

  const handleChange = (field: keyof ApiSettings, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCopyVar = (varName: string) => {
    navigator.clipboard.writeText(varName);
    setCopiedVar(varName);
    setTimeout(() => setCopiedVar(null), 2500);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setRefreshMessage(null);
    setErrorMessage(null);
    try {
      if (onRefreshSettings) {
        await onRefreshSettings();
      }
      setRefreshMessage("Status variabel Vercel berhasil diperbarui dari server!");
      setTimeout(() => setRefreshMessage(null), 3500);
    } catch (e: any) {
      setErrorMessage("Gagal memuat status terbaru dari server.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleSubmitLocal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apiSettings.isVercel) {
      setErrorMessage(
        "Aplikasi sedang berjalan online di Vercel. Penulisan ke file .env.local dinonaktifkan di server online demi keamanan. Silakan gunakan tab 'Mode Produksi Vercel'."
      );
      return;
    }

    setSaving(true);
    setErrorMessage(null);
    setSaveSuccessMessage(null);

    try {
      const payload: ApiSettings = {
        ...formData,
      };
      if (newAdminSecretInput) {
        (payload as any).newAdminSecret = newAdminSecretInput;
      }

      const result = await onSaveSettings(payload, adminSecretInput);
      if (result.success) {
        setSaveSuccessMessage(
          result.message || "Pengaturan berhasil diverifikasi dan disimpan ke file .env.local!"
        );
        setAdminSecretInput("");
        setNewAdminSecretInput("");
        setTimeout(() => setSaveSuccessMessage(null), 4000);
      } else {
        setErrorMessage(result.message || "Gagal menyimpan ke server.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal menyimpan pengaturan.");
    } finally {
      setSaving(false);
    }
  };

  // Structured list of environment variables for Vercel
  const vercelVariables: EnvVarItem[] = [
    {
      key: "INSTAGRAM_ACCESS_TOKEN",
      category: "Instagram",
      required: true,
      description: "User Access Token jangka panjang (Long-Lived, masa aktif 60 hari) dari Meta for Developers.",
      maskedVal: apiSettings.maskedInstagramToken,
      isConfigured: Boolean(apiSettings.variablesStatus?.INSTAGRAM_ACCESS_TOKEN),
    },
    {
      key: "INSTAGRAM_BUSINESS_ID",
      category: "Instagram",
      required: true,
      description: "ID Akun Bisnis Instagram @cahayahumaira (contoh: 17841400123456789).",
      maskedVal: apiSettings.instagramBusinessId,
      isConfigured: Boolean(apiSettings.variablesStatus?.INSTAGRAM_BUSINESS_ID),
    },
    {
      key: "FACEBOOK_PAGE_ID",
      category: "Instagram",
      required: false,
      description: "ID Facebook Page dakwah yang tertaut dengan akun Instagram @cahayahumaira.",
      maskedVal: apiSettings.facebookPageId,
      isConfigured: Boolean(apiSettings.variablesStatus?.FACEBOOK_PAGE_ID),
    },
    {
      key: "YOUTUBE_CLIENT_ID",
      category: "YouTube",
      required: true,
      description: "OAuth 2.0 Client ID dari Google Cloud Console (akhiran .apps.googleusercontent.com).",
      maskedVal: apiSettings.youtubeClientId,
      isConfigured: Boolean(apiSettings.variablesStatus?.YOUTUBE_CLIENT_ID),
    },
    {
      key: "YOUTUBE_CLIENT_SECRET",
      category: "YouTube",
      required: true,
      description: "OAuth 2.0 Client Secret dari Google Cloud Console (diawali GOCSPX-).",
      maskedVal: apiSettings.maskedYoutubeSecret,
      isConfigured: Boolean(apiSettings.variablesStatus?.YOUTUBE_CLIENT_SECRET),
    },
    {
      key: "YOUTUBE_REFRESH_TOKEN",
      category: "YouTube",
      required: true,
      description: "OAuth 2.0 Refresh Token dari Google OAuth Playground untuk izin youtube.upload permanen.",
      maskedVal: apiSettings.maskedYoutubeRefreshToken,
      isConfigured: Boolean(apiSettings.variablesStatus?.YOUTUBE_REFRESH_TOKEN),
    },
    {
      key: "YOUTUBE_API_KEY",
      category: "YouTube",
      required: false,
      description: "API Key YouTube Data API v3 untuk operasi pembacaan data publik (diawali AIzaSy).",
      maskedVal: apiSettings.youtubeApiKey,
      isConfigured: Boolean(apiSettings.variablesStatus?.YOUTUBE_API_KEY),
    },
    {
      key: "GEMINI_API_KEY",
      category: "AI",
      required: false,
      description:
        "Google Gemini API Key (membaca GEMINI_API_KEY lalu GOOGLE_GENERATIVE_AI_API_KEY secara berurutan di backend).",
      maskedVal: apiSettings.maskedGeminiKey,
      isConfigured: Boolean(apiSettings.geminiConfigured),
    },
    {
      key: "ADMIN_SECRET",
      category: "Security",
      required: false,
      description: "Kunci rahasia pengaman admin untuk mengunci perubahan konfigurasi sistem.",
      isConfigured: Boolean(apiSettings.variablesStatus?.ADMIN_SECRET),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-humaira-goldLight/50 via-white to-humaira-sageLight/40 rounded-3xl p-6 sm:p-7 border border-humaira-gold/30 shadow-soft">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-humaira-gold/30 text-xs font-semibold text-humaira-goldDark mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-humaira-gold" />
              <span>
                {apiSettings.isVercel
                  ? "Lingkungan Terdeteksi: Vercel Cloud Production"
                  : "Lingkungan Terdeteksi: Pengembangan Lokal (Localhost)"}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-humaira-plum">
              Pusat Pengaturan API & Keamanan Server
            </h2>
            <p className="text-xs sm:text-sm text-humaira-plumMuted mt-1 max-w-2xl leading-relaxed">
              Kredensial dan token dakwah dikelola secara aman di sisi server. Token rahasia{" "}
              <strong>tidak pernah diekspos ke browser</strong> demi melindungi akun dakwah Anda.
            </p>
          </div>

          {/* Environment Switcher Pills */}
          <div className="flex items-center bg-humaira-cream/80 p-1.5 rounded-2xl border border-humaira-gold/30">
            <button
              type="button"
              onClick={() => setEnvMode("vercel")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                envMode === "vercel"
                  ? "bg-white text-humaira-plum shadow-sm border border-humaira-gold/40"
                  : "text-humaira-plumMuted hover:text-humaira-plum"
              }`}
            >
              <Cloud className="w-3.5 h-3.5 text-humaira-goldDark" />
              <span>Mode Vercel (Produksi)</span>
              {apiSettings.isVercel && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setEnvMode("local")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                envMode === "local"
                  ? "bg-white text-humaira-plum shadow-sm border border-humaira-gold/40"
                  : "text-humaira-plumMuted hover:text-humaira-plum"
              }`}
            >
              <Laptop className="w-3.5 h-3.5 text-humaira-sageDark" />
              <span>Mode Lokal (.env.local)</span>
              {!apiSettings.isVercel && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Vercel Production View OR Local Development View */}
        <div className="lg:col-span-7 space-y-5">
          {envMode === "vercel" ? (
            /* ============================================================== */
            /* MODE PRODUKSI VERCEL (TIDAK MENCOBA MENULIS .ENV.LOCAL)       */
            /* ============================================================== */
            <div className="space-y-5">
              {/* Vercel Cloud Status Banner */}
              <div className="bg-white rounded-3xl p-6 border-2 border-humaira-gold/30 shadow-soft space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-humaira-goldLight to-amber-100 text-humaira-goldDark flex items-center justify-center shadow-sm">
                      <Cloud className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-humaira-plum">
                        Manajemen API Key Produksi Vercel
                      </h3>
                      <p className="text-[11px] text-humaira-plumMuted">
                        Penyimpanan aman melalui Vercel Environment Variables
                      </p>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-humaira-sageLight text-humaira-sageDark border border-humaira-sage/30 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-humaira-sage" />
                    Cloud Serverless
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-humaira-cream/60 border border-humaira-gold/20 text-xs text-humaira-plum space-y-1.5">
                  <p className="font-semibold text-humaira-goldDark flex items-center gap-1">
                    <Info className="w-3.5 h-3.5" />
                    Ketentuan Penyimpanan Cloud di Vercel:
                  </p>
                  <p className="text-[11px] leading-relaxed text-humaira-plumMuted">
                    Sesuai arsitektur serverless, website yang online di Vercel{" "}
                    <strong>tidak menulis file .env.local</strong> ke disk server. Semua kredensial
                    disetel permanen dan aman melalui menu{" "}
                    <strong>Project Settings &gt; Environment Variables</strong> pada Vercel Dashboard.
                  </p>
                </div>

                {/* 3 Main Services Status Badges */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-200/80">
                    <div className="flex items-center gap-1.5 mb-1 text-rose-700">
                      <Instagram className="w-3.5 h-3.5" />
                      <span className="text-[11px] font-bold">Instagram Reels</span>
                    </div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        apiSettings.instagramConfigured
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {apiSettings.instagramConfigured ? "✓ Terkonfigurasi" : "Belum Lengkap"}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-red-50/70 border border-red-200/80">
                    <div className="flex items-center gap-1.5 mb-1 text-red-700">
                      <Youtube className="w-3.5 h-3.5" />
                      <span className="text-[11px] font-bold">YouTube Shorts</span>
                    </div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        apiSettings.youtubeConfigured
                          ? "✓ OAuth Siap"
                          : "Belum Lengkap"
                      }`}
                    >
                      {apiSettings.youtubeConfigured ? "✓ Terkonfigurasi" : "Belum Lengkap"}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80">
                    <div className="flex items-center gap-1.5 mb-1 text-amber-700">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span className="text-[11px] font-bold">Google Gemini AI</span>
                    </div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        apiSettings.geminiConfigured
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {apiSettings.geminiConfigured
                        ? `✓ Aktif${apiSettings.geminiKeySource ? ` (${apiSettings.geminiKeySource})` : ""}`
                        : "Mode Cadangan"}
                    </span>
                  </div>
                </div>

                {/* Actions: Refresh & Go to Vercel */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-humaira-gold text-white text-xs font-bold shadow-sm hover:bg-humaira-goldDark transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
                    <span>{refreshing ? "Memeriksa Status..." : "Periksa Ulang Status Koneksi"}</span>
                  </button>

                  <a
                    href="https://vercel.com/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-humaira-gold/40 text-humaira-plum text-xs font-bold hover:bg-humaira-cream/50 transition-all shadow-sm"
                  >
                    <span>Buka Vercel Dashboard</span>
                    <ExternalLink className="w-3.5 h-3.5 text-humaira-goldDark" />
                  </a>
                </div>

                {refreshMessage && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center flex items-center justify-center gap-2 animate-fade-in">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{refreshMessage}</span>
                  </div>
                )}
              </div>

              {/* Table of Vercel Environment Variables */}
              <div className="bg-white rounded-3xl p-6 border border-humaira-gold/30 shadow-soft space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-humaira-gold/15">
                  <div>
                    <h3 className="text-sm font-bold text-humaira-plum">
                      Daftar Variabel Lingkungan untuk Vercel
                    </h3>
                    <p className="text-[11px] text-humaira-plumMuted">
                      Salin nama variabel di bawah ini ke menu Environment Variables di Vercel Dashboard
                    </p>
                  </div>
                  <span className="text-[10px] text-humaira-plumMuted font-mono">
                    9 Variabel
                  </span>
                </div>

                <div className="space-y-3">
                  {vercelVariables.map((item) => (
                    <div
                      key={item.key}
                      className="p-3.5 rounded-2xl border border-humaira-gold/20 bg-humaira-cream/30 hover:bg-humaira-cream/60 transition-all space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-bold font-mono text-humaira-plum bg-white px-2 py-0.5 rounded-md border border-humaira-gold/30">
                            {item.key}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopyVar(item.key)}
                            className="p-1 rounded-md text-humaira-plumMuted hover:text-humaira-goldDark hover:bg-white transition-all"
                            title="Salin nama variabel"
                          >
                            {copiedVar === item.key ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              item.isConfigured
                                ? "bg-emerald-100 text-emerald-800"
                                : item.required
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {item.isConfigured
                              ? "✓ Terpasang di Vercel"
                              : item.required
                              ? "Belum Terpasang (Wajib)"
                              : "Opsional"}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-humaira-plumMuted leading-relaxed">
                        {item.description}
                      </p>

                      {item.maskedVal && (
                        <div className="text-[10px] font-mono text-emerald-800 flex items-center gap-1">
                          <span className="font-semibold">Aktif di server:</span>
                          <span className="bg-white/80 px-1.5 py-0.5 rounded border border-emerald-200">
                            {item.maskedVal}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-2xl bg-humaira-goldLight/30 border border-humaira-gold/30 text-xs text-humaira-plum space-y-1">
                  <span className="font-bold text-humaira-goldDark flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Penting Setelah Menambah Variabel di Vercel:
                  </span>
                  <p className="text-[11px] leading-relaxed text-humaira-plumMuted">
                    Setelah Anda menyimpan variabel di Vercel Dashboard, lakukan{" "}
                    <strong>Redeploy</strong> (Deploy ulang) di Vercel melalui tab{" "}
                    <em>Deployments &gt; titik tiga (...) &gt; Redeploy</em> agar serverless runtime
                    Vercel memuat variabel terbaru ke server aplikasi.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* ============================================================== */
            /* MODE PENGEMBANGAN LOKAL (.ENV.LOCAL UNTUK LOCALHOST)           */
            /* ============================================================== */
            <form onSubmit={handleSubmitLocal} className="space-y-5">
              {apiSettings.isVercel && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                    Aplikasi Sedang Berjalan Online di Vercel
                  </p>
                  <p className="text-[11px] leading-relaxed text-amber-700">
                    Penulisan ke file .env.local dinonaktifkan di server online Vercel demi keamanan.
                    Silakan gunakan tab <strong>&apos;Mode Vercel (Produksi)&apos;</strong> di atas untuk melihat
                    daftar variabel produksi.
                  </p>
                </div>
              )}

              {/* Admin Key Card */}
              <div className="bg-white rounded-3xl p-6 border-2 border-humaira-gold/40 shadow-soft space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-humaira-gold/15">
                  <div className="w-8 h-8 rounded-xl bg-humaira-goldLight text-humaira-goldDark flex items-center justify-center">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-humaira-plum">
                      Autentikasi Kunci Admin Lokal
                    </h3>
                    <p className="text-[11px] text-humaira-plumMuted">
                      {apiSettings.adminConfigured
                        ? "Masukkan Kunci Admin Anda untuk dapat mengubah file .env.local."
                        : "Kunci Admin belum dibuat. Tentukan kunci admin Anda di bawah untuk mengunci akses lokal."}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                    Kunci Admin Saat Ini (Admin Secret):
                  </label>
                  <input
                    type="password"
                    value={adminSecretInput}
                    onChange={(e) => setAdminSecretInput(e.target.value)}
                    placeholder="Masukkan Kunci Rahasia Admin..."
                    disabled={apiSettings.isVercel}
                    className="w-full px-3.5 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 font-mono disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                    Ganti / Tetapkan Kunci Admin Baru (Opsional):
                  </label>
                  <input
                    type="password"
                    value={newAdminSecretInput}
                    onChange={(e) => setNewAdminSecretInput(e.target.value)}
                    placeholder="Kosongkan jika tidak ingin mengganti kunci admin"
                    disabled={apiSettings.isVercel}
                    className="w-full px-3.5 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 font-mono disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Instagram Section */}
              <div className="bg-white rounded-3xl p-6 border border-humaira-gold/30 shadow-soft space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-humaira-gold/15">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                      <Instagram className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-humaira-plum">
                        1. Meta Graph API (Instagram Reels)
                      </h3>
                      <p className="text-[11px] text-humaira-plumMuted">
                        Target akun bisnis Instagram @cahayahumaira
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      apiSettings.instagramConfigured
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {apiSettings.instagramConfigured ? "✓ Terkonfigurasi" : "Belum Disetel"}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-humaira-plumMuted">
                      Instagram Access Token (Long-Lived):
                    </label>
                    {apiSettings.maskedInstagramToken && (
                      <span className="text-[10px] text-emerald-700 font-mono">
                        Aktif: {apiSettings.maskedInstagramToken}
                      </span>
                    )}
                  </div>
                  <input
                    type="password"
                    value={formData.instagramAccessToken || ""}
                    onChange={(e) => handleChange("instagramAccessToken", e.target.value)}
                    disabled={apiSettings.isVercel}
                    placeholder={
                      apiSettings.instagramConfigured
                        ? "•••••••••••••••• (Isi hanya jika ingin memperbarui token)"
                        : "EAAGm..."
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 disabled:opacity-50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                      Instagram Business Account ID:
                    </label>
                    <input
                      type="text"
                      value={formData.instagramBusinessId || ""}
                      onChange={(e) => handleChange("instagramBusinessId", e.target.value)}
                      disabled={apiSettings.isVercel}
                      placeholder={apiSettings.instagramBusinessId || "17841400..."}
                      className="w-full px-3 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                      Facebook Page ID:
                    </label>
                    <input
                      type="text"
                      value={formData.facebookPageId || ""}
                      onChange={(e) => handleChange("facebookPageId", e.target.value)}
                      disabled={apiSettings.isVercel}
                      placeholder={apiSettings.facebookPageId || "10928374..."}
                      className="w-full px-3 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>

              {/* YouTube Section */}
              <div className="bg-white rounded-3xl p-6 border border-humaira-gold/30 shadow-soft space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-humaira-gold/15">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                      <Youtube className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-humaira-plum">
                        2. Google & YouTube Data API v3 (OAuth 2.0)
                      </h3>
                      <p className="text-[11px] text-humaira-plumMuted">
                        Kredensial OAuth 2.0 untuk upload video dan shorts
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      apiSettings.youtubeConfigured
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {apiSettings.youtubeConfigured ? "✓ OAuth Siap" : "Belum Disetel"}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                    YouTube API Key:
                  </label>
                  <input
                    type="password"
                    value={formData.youtubeApiKey || ""}
                    onChange={(e) => handleChange("youtubeApiKey", e.target.value)}
                    disabled={apiSettings.isVercel}
                    placeholder={
                      apiSettings.youtubeApiKey
                        ? "•••••••••••••••• (Isi hanya jika ingin memperbarui)"
                        : "AIzaSy..."
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 disabled:opacity-50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                      OAuth Client ID:
                    </label>
                    <input
                      type="text"
                      value={formData.youtubeClientId || ""}
                      onChange={(e) => handleChange("youtubeClientId", e.target.value)}
                      disabled={apiSettings.isVercel}
                      placeholder={apiSettings.youtubeClientId || "xxxx.apps.googleusercontent.com"}
                      className="w-full px-3 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                      OAuth Client Secret:
                    </label>
                    <input
                      type="password"
                      value={formData.youtubeClientSecret || ""}
                      onChange={(e) => handleChange("youtubeClientSecret", e.target.value)}
                      disabled={apiSettings.isVercel}
                      placeholder={
                        apiSettings.maskedYoutubeSecret
                          ? "••••••••••••••••"
                          : "GOCSPX-..."
                      }
                      className="w-full px-3 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-humaira-plumMuted">
                      YouTube Refresh Token (Wajib untuk Auto-Upload):
                    </label>
                    {apiSettings.maskedYoutubeRefreshToken && (
                      <span className="text-[10px] text-emerald-700 font-mono">
                        Aktif: {apiSettings.maskedYoutubeRefreshToken}
                      </span>
                    )}
                  </div>
                  <input
                    type="password"
                    value={formData.youtubeRefreshToken || ""}
                    onChange={(e) => handleChange("youtubeRefreshToken", e.target.value)}
                    disabled={apiSettings.isVercel}
                    placeholder={
                      apiSettings.youtubeConfigured
                        ? "•••••••••••••••• (Refresh Token Aman di Server)"
                        : "1//04..."
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Gemini AI Key */}
              <div className="bg-white rounded-3xl p-6 border border-humaira-gold/30 shadow-soft space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-humaira-gold/15">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-humaira-goldLight text-humaira-goldDark flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-humaira-plum">
                        3. Google Gemini AI API Key
                      </h3>
                      <p className="text-[11px] text-humaira-plumMuted">
                        Untuk generator caption dakwah (diproses aman via backend)
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      apiSettings.geminiConfigured
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {apiSettings.geminiConfigured
                        ? `✓ Aktif${apiSettings.geminiKeySource ? ` (${apiSettings.geminiKeySource})` : ""}`
                        : "Mode Cadangan"}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                    Gemini API Key:
                  </label>
                  <input
                    type="password"
                    value={formData.geminiApiKey || ""}
                    onChange={(e) => handleChange("geminiApiKey", e.target.value)}
                    disabled={apiSettings.isVercel}
                    placeholder={
                      apiSettings.geminiConfigured
                        ? "•••••••••••••••• (Key Tersimpan di Server)"
                        : "AIzaSy..."
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Save Button */}
              <button
                type="submit"
                disabled={saving || apiSettings.isVercel}
                className="w-full py-3.5 rounded-2xl bg-humaira-gold text-white font-bold text-sm shadow-md hover:bg-humaira-goldDark transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>
                  {saving
                    ? "Menyimpan ke .env.local..."
                    : apiSettings.isVercel
                    ? "Tersedia Hanya di Komputer Lokal"
                    : "Simpan Pengaturan ke .env.local Lokal"}
                </span>
              </button>

              {saveSuccessMessage && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold text-center flex items-center justify-center gap-2 animate-fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{saveSuccessMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Right Column: Step-by-Step UI Tutorial */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-humaira-gold/30 shadow-soft space-y-4">
            <h3 className="text-sm font-bold font-serif text-humaira-plum pb-3 border-b border-humaira-gold/15 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-humaira-goldDark" />
              <span>Panduan Setup Kredensial & Vercel</span>
            </h3>

            {/* Vercel Tutorial Accordion */}
            <div className="border border-humaira-gold/20 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowVercelTutorial(!showVercelTutorial)}
                className="w-full p-3.5 bg-humaira-goldLight/20 hover:bg-humaira-goldLight/40 flex items-center justify-between text-xs font-bold text-humaira-plum transition-all"
              >
                <span className="flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-humaira-goldDark" />
                  Cara Menyetel Environment Variables di Vercel
                </span>
                {showVercelTutorial ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showVercelTutorial && (
                <div className="p-4 bg-white text-xs text-humaira-plumMuted space-y-2.5 leading-relaxed">
                  <p>
                    <strong>Langkah 1:</strong> Buka{" "}
                    <a
                      href="https://vercel.com/dashboard"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-humaira-goldDark underline font-semibold inline-flex items-center gap-0.5"
                    >
                      Vercel Dashboard <ExternalLink className="w-3 h-3" />
                    </a>{" "}
                    dan pilih project <strong>cahaya-humaira</strong> Anda.
                  </p>
                  <p>
                    <strong>Langkah 2:</strong> Masuk ke menu tab <strong>Settings</strong> &gt;{" "}
                    <strong>Environment Variables</strong> di sisi kiri.
                  </p>
                  <p>
                    <strong>Langkah 3:</strong> Masukkan nama variabel (Key) sesuai tabel di sebelah kiri
                    (misalnya: <code>INSTAGRAM_ACCESS_TOKEN</code>) dan tempel nilai tokennya pada kolom Value.
                  </p>
                  <p>
                    <strong>Langkah 4:</strong> Centang pilihan Environment: <em>Production</em>,{" "}
                    <em>Preview</em>, dan <em>Development</em>, lalu klik <strong>Save</strong>.
                  </p>
                  <p>
                    <strong>Langkah 5 (PENTING):</strong> Buka tab <strong>Deployments</strong>, klik tombol titik
                    tiga (...) pada deployment terbaru Anda, lalu pilih <strong>Redeploy</strong> agar Next.js memuat variabel baru ke server.
                  </p>
                </div>
              )}
            </div>

            {/* Instagram Tutorial Accordion */}
            <div className="border border-humaira-gold/20 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowMetaTutorial(!showMetaTutorial)}
                className="w-full p-3.5 bg-rose-50/50 hover:bg-rose-50 flex items-center justify-between text-xs font-bold text-humaira-plum transition-all"
              >
                <span className="flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-rose-600" />
                  Cara Mendapatkan Token Instagram Reels
                </span>
                {showMetaTutorial ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showMetaTutorial && (
                <div className="p-4 bg-white text-xs text-humaira-plumMuted space-y-2.5 leading-relaxed">
                  <p>
                    <strong>Langkah 1:</strong> Ubah akun Instagram <code>@cahayahumaira</code> menjadi{" "}
                    <strong>Akun Profesional / Bisnis</strong> dan tautkan ke Facebook Page dakwah Anda.
                  </p>
                  <p>
                    <strong>Langkah 2:</strong> Buka{" "}
                    <a
                      href="https://developers.facebook.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-rose-600 underline font-semibold inline-flex items-center gap-0.5"
                    >
                      Meta for Developers <ExternalLink className="w-3 h-3" />
                    </a>
                    , buat aplikasi tipe &quot;Business&quot;, lalu aktifkan produk <strong>Instagram Graph API</strong>.
                  </p>
                  <p>
                    <strong>Langkah 3:</strong> Pada Graph API Explorer, pilih permissions:
                    <br />
                    <code>instagram_basic</code>, <code>instagram_content_publish</code>,{" "}
                    <code>pages_read_engagement</code>, <code>pages_show_list</code>.
                  </p>
                  <p>
                    <strong>Langkah 4:</strong> Generate Access Token, lalu tukarkan menjadi{" "}
                    <strong>Long-Lived Token (masa aktif 60 hari)</strong>.
                  </p>
                </div>
              )}
            </div>

            {/* YouTube Tutorial Accordion */}
            <div className="border border-humaira-gold/20 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowYoutubeTutorial(!showYoutubeTutorial)}
                className="w-full p-3.5 bg-red-50/50 hover:bg-red-50 flex items-center justify-between text-xs font-bold text-humaira-plum transition-all"
              >
                <span className="flex items-center gap-2">
                  <Youtube className="w-4 h-4 text-red-600" />
                  Cara Mendapatkan Kredensial YouTube API v3
                </span>
                {showYoutubeTutorial ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showYoutubeTutorial && (
                <div className="p-4 bg-white text-xs text-humaira-plumMuted space-y-2.5 leading-relaxed">
                  <p>
                    <strong>Langkah 1:</strong> Buka{" "}
                    <a
                      href="https://console.cloud.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-red-600 underline font-semibold inline-flex items-center gap-0.5"
                    >
                      Google Cloud Console <ExternalLink className="w-3 h-3" />
                    </a>
                    , buat project baru, lalu aktifkan library <strong>YouTube Data API v3</strong>.
                  </p>
                  <p>
                    <strong>Langkah 2:</strong> Di menu Credentials, buat <strong>OAuth 2.0 Client ID</strong> tipe &quot;Web application&quot;.
                    Tambahkan URI pengalihan (redirect):
                    <br />
                    <code>https://developers.google.com/oauthplayground</code>
                  </p>
                  <p>
                    <strong>Langkah 3:</strong> Ambil Refresh Token melalui Google OAuth 2.0 Playground dengan scope{" "}
                    <code>https://www.googleapis.com/auth/youtube.upload</code>.
                  </p>
                  <p>
                    <strong>Langkah 4:</strong> Masukkan Client ID, Client Secret, dan Refresh Token ke Vercel Environment Variables.
                  </p>
                </div>
              )}
            </div>

            {/* Gemini Tutorial Accordion */}
            <div className="border border-humaira-gold/20 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowGeminiTutorial(!showGeminiTutorial)}
                className="w-full p-3.5 bg-amber-50/50 hover:bg-amber-50 flex items-center justify-between text-xs font-bold text-humaira-plum transition-all"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  Cara Mendapatkan Google Gemini API Key
                </span>
                {showGeminiTutorial ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showGeminiTutorial && (
                <div className="p-4 bg-white text-xs text-humaira-plumMuted space-y-2.5 leading-relaxed">
                  <p>
                    <strong>Langkah 1:</strong> Buka{" "}
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-700 underline font-semibold inline-flex items-center gap-0.5"
                    >
                      Google AI Studio <ExternalLink className="w-3 h-3" />
                    </a>
                    .
                  </p>
                  <p>
                    <strong>Langkah 2:</strong> Klik tombol <strong>&quot;Create API Key&quot;</strong>.
                  </p>
                  <p>
                    <strong>Langkah 3:</strong> Salin API Key yang dihasilkan dan masukkan sebagai variabel{" "}
                    <code>GEMINI_API_KEY</code> di Vercel Dashboard. API Key ini hanya digunakan secara aman di sisi server backend.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
