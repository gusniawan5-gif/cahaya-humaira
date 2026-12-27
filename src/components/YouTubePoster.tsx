"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Youtube,
  Send,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Film,
  Key,
  ShieldAlert,
  Sparkles,
  ShieldCheck,
  UploadCloud,
  FileVideo,
  Clock,
  HardDrive,
  PlaySquare,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import confetti from "canvas-confetti";
import { ApiSettings, YouTubeStatus } from "@/types";

interface YouTubePosterProps {
  videoFile: File | null;
  videoUrl: string | null;
  videoTitle: string;
  videoCaption: string;
  apiSettings: ApiSettings;
  youtubeStatus?: YouTubeStatus | null;
  onNavigateToSettings: () => void;
  onPostPublished?: (platform: "youtube", id: string) => void;
}

// 5 MB chunk size (exact multiple of 256 KiB as required by Google Resumable Upload)
const CHUNK_SIZE = 5 * 1024 * 1024;

export default function YouTubePoster({
  videoFile: initialVideoFile,
  videoUrl: initialVideoUrl,
  videoTitle,
  videoCaption,
  apiSettings,
  youtubeStatus,
  onNavigateToSettings,
  onPostPublished,
}: YouTubePosterProps) {
  // Mode: "shorts" or "long"
  const [uploadMode, setUploadMode] = useState<"shorts" | "long">("long");

  // Selected file state (can be from props or selected directly in this tab)
  const [selectedFile, setSelectedFile] = useState<File | null>(initialVideoFile);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialVideoUrl);
  const [videoDurationSec, setVideoDurationSec] = useState<number | null>(null);

  // Form Fields
  const [title, setTitle] = useState<string>(videoTitle || "Kajian Islam Cahaya Humaira");
  const [description, setDescription] = useState<string>(videoCaption);
  const [tags, setTags] = useState<string>("Cahaya Humaira, Dakwah Sunnah, Jambi Mengaji, Kajian Islam");
  const [privacyStatus, setPrivacyStatus] = useState<"public" | "unlisted" | "private">("public");
  const [simulateMode, setSimulateMode] = useState<boolean>(false);
  const [isSimulationResult, setIsSimulationResult] = useState<boolean>(false);

  // Upload Progress States
  const [loading, setLoading] = useState<boolean>(false);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [uploadSuccess, setUploadSuccess] = useState<boolean>(false);
  const [publishedVideoUrl, setPublishedVideoUrl] = useState<string | null>(null);
  const [publishedVideoId, setPublishedVideoId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  // Resumable Session State for retry/resume
  const [resumableSessionUrl, setResumableSessionUrl] = useState<string | null>(null);
  const [bytesUploaded, setBytesUploaded] = useState<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync props changes
  useEffect(() => {
    if (initialVideoFile && !selectedFile) {
      setSelectedFile(initialVideoFile);
      setPreviewUrl(initialVideoUrl);
    }
  }, [initialVideoFile, initialVideoUrl, selectedFile]);

  useEffect(() => {
    if (videoTitle) setTitle(videoTitle);
    if (videoCaption) setDescription(videoCaption);
  }, [videoTitle, videoCaption]);

  // Read video duration when file/preview changes
  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    const video = e.currentTarget;
    if (video.duration && !isNaN(video.duration)) {
      setVideoDurationSec(Math.round(video.duration));
      // Auto-suggest mode if duration <= 60s
      if (video.duration <= 60 && uploadMode === "long") {
        setUploadMode("shorts");
      }
    }
  };

  // Handle local file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const validExtensions = ["video/mp4", "video/quicktime", "video/x-m4v"];
      if (!validExtensions.includes(file.type) && !file.name.match(/\.(mp4|mov)$/i)) {
        setErrorMessage("Format file harus berupa MP4 atau MOV.");
        return;
      }
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      if (!title || title.includes("🌸")) {
        const cleanName = file.name
          .replace(/\.[^/.]+$/, "")
          .replace(/[_-]/g, " ")
          .replace(/^\w/, (c) => c.toUpperCase());
        setTitle(`${cleanName} | Cahaya Humaira`);
      }
    }
  };

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Format duration seconds to mm:ss or hh:mm:ss
  const formatDuration = (seconds: number | null): string => {
    if (seconds === null || isNaN(seconds)) return "Menghitung...";
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // ==========================================
  // RESUMABLE PROTOCOL UPLOAD IMPLEMENTATION
  // ==========================================
  const executeResumableUpload = async (file: File) => {
    setLoading(true);
    setErrorMessage(null);
    setUploadNotice(null);
    setUploadSuccess(false);
    setIsSimulationResult(false);
    setProgressPercent(0);
    setStatusMessage("Menginisiasi sesi upload ke YouTube Data API...");

    abortControllerRef.current = new AbortController();

    try {
      // Step 1: Inisiasi Resumable Upload Session melalui backend (tanpa kirim video)
      let uploadUrl = resumableSessionUrl;

      if (!uploadUrl) {
        const initRes = await fetch("/api/youtube/resumable-init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            description,
            tags,
            privacyStatus,
            fileSizeBytes: file.size,
            mimeType: file.type || "video/mp4",
            isShorts: uploadMode === "shorts",
            simulate: simulateMode,
          }),
          signal: abortControllerRef.current?.signal,
        });

        const initData = await initRes.json();
        if (!initRes.ok || !initData.success) {
          throw new Error(initData.error || "Gagal menginisiasi sesi upload YouTube.");
        }

        if (initData.notice) {
          setUploadNotice(initData.notice);
        }

        // Mode Simulasi (hanya aktif jika pengguna memilihnya sendiri)
        if (initData.isSimulation) {
          setIsSimulationResult(true);
          setStatusMessage("SIMULASI: Menjalankan simulasi upload YouTube...");
          const totalSteps = 10;
          for (let i = 1; i <= totalSteps; i++) {
            await new Promise((r) => setTimeout(r, 200));
            const pct = Math.round((i / totalSteps) * 100);
            setProgressPercent(pct);
            setStatusMessage(`SIMULASI chunking: ${pct}%...`);
          }
          setPublishedVideoId(null);
          setPublishedVideoUrl(null);
          setUploadSuccess(true);
          setStatusMessage("SIMULASI selesai (tidak ada video yang diunggah ke YouTube).");
          setLoading(false);
          return;
        }

        uploadUrl = initData.uploadUrl;
        setResumableSessionUrl(uploadUrl);
      }

      if (!uploadUrl) {
        throw new Error("Sesi upload URL tidak diperoleh.");
      }

      // Step 2: Pengiriman Chunk Video Langsung ke YouTube Resumable URI
      const totalBytes = file.size;
      let startByte = bytesUploaded;

      // Cek status range jika sedang melanjutkan sesi terputus
      if (startByte > 0) {
        setStatusMessage("Mengecek posisi range upload yang sudah tersimpan di Google...");
        try {
          const statusCheckRes = await fetch(uploadUrl, {
            method: "PUT",
            headers: {
              "Content-Range": `bytes */${totalBytes}`,
            },
          });
          if (statusCheckRes.status === 308) {
            const rangeHeader = statusCheckRes.headers.get("Range");
            if (rangeHeader) {
              const match = rangeHeader.match(/bytes=0-(\d+)/);
              if (match) {
                startByte = parseInt(match[1], 10) + 1;
                setBytesUploaded(startByte);
              }
            }
          } else if (statusCheckRes.ok) {
            // Sudah selesai sebelumnya
            const finishedData = await statusCheckRes.json();
            handleUploadCompleted(finishedData);
            return;
          }
        } catch (e) {
          console.warn("Status check query failed, starting from recorded startByte", e);
        }
      }

      // Upload Chunk Loop
      while (startByte < totalBytes) {
        const endByte = Math.min(startByte + CHUNK_SIZE, totalBytes);
        const chunk = file.slice(startByte, endByte);
        const chunkLength = endByte - startByte;

        const currentPct = Math.round((startByte / totalBytes) * 100);
        setProgressPercent(currentPct);
        setStatusMessage(
          `Mengunggah video ke YouTube: ${currentPct}% (${formatFileSize(startByte)} / ${formatFileSize(totalBytes)})...`
        );

        let attempt = 0;
        let chunkUploaded = false;

        while (attempt < 3 && !chunkUploaded) {
          try {
            attempt++;
            const chunkRes = await fetch(uploadUrl, {
              method: "PUT",
              headers: {
                "Content-Length": chunkLength.toString(),
                "Content-Range": `bytes ${startByte}-${endByte - 1}/${totalBytes}`,
              },
              body: chunk,
              signal: abortControllerRef.current?.signal,
            });

            if (chunkRes.status === 308) {
              // 308 Resume Incomplete: Chunk diterima, lanjut ke chunk berikutnya
              startByte = endByte;
              setBytesUploaded(startByte);
              chunkUploaded = true;
            } else if (chunkRes.ok || chunkRes.status === 200 || chunkRes.status === 201) {
              // Upload Selesai!
              const responseData = await chunkRes.json();
              setProgressPercent(100);
              setStatusMessage("Verifikasi selesai! Video berhasil terbit.");
              handleUploadCompleted(responseData);
              return;
            } else {
              const errBody = await chunkRes.text();
              throw new Error(`Google HTTP ${chunkRes.status}: ${errBody}`);
            }
          } catch (chunkErr: any) {
            if (chunkErr.name === "AbortError") {
              setStatusMessage("Proses upload dijeda oleh pengguna.");
              setLoading(false);
              return;
            }
            if (attempt >= 3) {
              throw new Error(`Gagal mengirim chunk setelah 3 percobaan: ${chunkErr.message}`);
            }
            // Exponential backoff
            await new Promise((r) => setTimeout(r, attempt * 1500));
          }
        }
      }
    } catch (err: any) {
      const msg = err?.message || "Terjadi kendala saat upload resumable YouTube.";
      console.error("[YouTubePoster] Upload gagal:", msg);
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  // Upload Selesai Handler
  const handleUploadCompleted = (data: any) => {
    const videoId = data?.id || "CH_youtube";
    const finalUrl = `https://youtu.be/${videoId}`;
    setPublishedVideoId(videoId);
    setPublishedVideoUrl(finalUrl);
    setUploadSuccess(true);
    setResumableSessionUrl(null);
    setBytesUploaded(0);
    triggerConfetti();
    onPostPublished?.("youtube", videoId);
  };

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#D4AF37", "#FF0000", "#FAF6EF", "#EED8B3"],
      });
    } catch (e) {}
  };

  // Handle Cancel / Pause
  const handleCancelUpload = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setLoading(false);
    setStatusMessage("Upload dijeda. Anda dapat melanjutkan kembali kapan saja.");
  };

  // Handle Reset / Retry
  const handleResetSession = () => {
    setResumableSessionUrl(null);
    setBytesUploaded(0);
    setProgressPercent(0);
    setStatusMessage("");
    setErrorMessage(null);
    setUploadSuccess(false);
  };

  // Main Submit Handler
  const handleStartUpload = () => {
    if (!selectedFile) {
      setErrorMessage("Silakan pilih file video terlebih dahulu dari laptop atau editor.");
      return;
    }
    executeResumableUpload(selectedFile);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-50/70 via-white to-humaira-goldLight/30 rounded-3xl p-6 sm:p-7 border border-red-200/60 shadow-soft">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-md">
              <Youtube className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold font-serif text-humaira-plum">
                  YouTube Video & Shorts Publisher
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-200">
                  Resumable Protocol
                </span>
              </div>
              <p className="text-xs text-humaira-plumMuted mt-0.5">
                Mendukung upload video kajian berdurasi panjang dan YouTube Shorts dengan protokol chunking stabil.
              </p>
            </div>
          </div>

          <button
            onClick={onNavigateToSettings}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-red-200 text-xs font-semibold text-humaira-plum hover:bg-red-50/50 transition-all"
          >
            <Key className="w-3.5 h-3.5 text-humaira-goldDark" />
            <span>Kredensial OAuth YouTube</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Section: Form & Controls */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-3xl p-6 border border-humaira-gold/30 shadow-soft space-y-5">
            {/* Mode Selector Tabs */}
            <div className="flex items-center justify-between pb-4 border-b border-humaira-gold/15">
              <div className="flex items-center gap-2 bg-humaira-cream/50 p-1 rounded-2xl border border-humaira-gold/20">
                <button
                  type="button"
                  onClick={() => setUploadMode("long")}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    uploadMode === "long"
                      ? "bg-humaira-plum text-white shadow-sm"
                      : "text-humaira-plum hover:bg-humaira-goldLight/40"
                  }`}
                >
                  <PlaySquare className="w-3.5 h-3.5" />
                  <span>Video Panjang (Kajian Lengkap)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setUploadMode("shorts")}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    uploadMode === "shorts"
                      ? "bg-red-600 text-white shadow-sm"
                      : "text-humaira-plum hover:bg-red-50"
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>YouTube Shorts (&le;60s)</span>
                </button>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-humaira-plum">
                <input
                  type="checkbox"
                  checked={simulateMode}
                  onChange={(e) => setSimulateMode(e.target.checked)}
                  className="rounded text-red-600 focus:ring-red-500"
                />
                <span>Mode Simulasi</span>
              </label>
            </div>

            {/* Server Connection Badge */}
            <div className="p-3 rounded-2xl bg-humaira-goldLight/30 border border-humaira-gold/25 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    youtubeStatus?.connected
                      ? "bg-emerald-500"
                      : youtubeStatus
                      ? "bg-rose-500"
                      : "bg-amber-400"
                  }`}
                />
                <span className="font-semibold text-humaira-plum truncate">
                  {youtubeStatus?.connected
                    ? `Channel Terhubung: ${youtubeStatus.channelTitle || "YouTube"}`
                    : youtubeStatus?.missingVariables?.length
                    ? `Variabel kosong (${youtubeStatus.environment}): ${youtubeStatus.missingVariables.join(", ")}`
                    : youtubeStatus?.googleError
                    ? `Koneksi YouTube Gagal (${youtubeStatus.environment}): ${youtubeStatus.googleError}`
                    : "Memeriksa koneksi ke YouTube API..."}
                </span>
              </div>
              {youtubeStatus && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/80 text-humaira-plum shrink-0 uppercase">
                  {youtubeStatus.environment}
                </span>
              )}
            </div>

            {/* File Selection Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-humaira-plumMuted">
                  Pilih File Video (MP4 / MOV):
                </label>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-semibold text-humaira-goldDark hover:underline"
                  >
                    Ganti Video
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/quicktime,.mp4,.mov"
                onChange={handleFileSelect}
                className="hidden"
              />

              {selectedFile ? (
                <div className="p-4 rounded-2xl bg-humaira-cream/30 border border-humaira-gold/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                      <FileVideo className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-humaira-plum truncate max-w-[280px] sm:max-w-[340px]">
                        {selectedFile.name}
                      </p>
                      <div className="flex items-center gap-3 text-[11px] text-humaira-plumMuted mt-0.5">
                        <span className="flex items-center gap-1">
                          <HardDrive className="w-3 h-3 text-humaira-goldDark" />
                          {formatFileSize(selectedFile.size)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-humaira-goldDark" />
                          {formatDuration(videoDurationSec)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      uploadMode === "shorts"
                        ? "bg-red-100 text-red-800 border border-red-200"
                        : "bg-humaira-plum/10 text-humaira-plum border border-humaira-plum/20"
                    }`}
                  >
                    {uploadMode === "shorts" ? "Shorts Mode" : "Long Video Mode"}
                  </span>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="p-6 rounded-2xl border-2 border-dashed border-humaira-gold/40 hover:border-humaira-gold cursor-pointer bg-humaira-cream/20 hover:bg-humaira-cream/40 transition-all flex flex-col items-center justify-center gap-2 text-center"
                >
                  <UploadCloud className="w-8 h-8 text-humaira-goldDark" />
                  <p className="text-xs font-bold text-humaira-plum">
                    Klik untuk memilih video dari laptop
                  </p>
                  <p className="text-[11px] text-humaira-plumMuted">
                    Format MP4 atau MOV • Tidak ada batasan 500 MB (Mendukung video kajian panjang)
                  </p>
                </div>
              )}

              {/* Hidden video element to detect duration */}
              {previewUrl && (
                <video
                  src={previewUrl}
                  onLoadedMetadata={handleLoadedMetadata}
                  className="hidden"
                />
              )}
            </div>

            {/* Title Input */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-humaira-plumMuted">
                  Judul Video (YouTube):
                </label>
                <span className="text-[10px] text-humaira-plumMuted">{title.length}/100</span>
              </div>
              <input
                type="text"
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Menjaga Keikhlasan Hati dalam Beramal | Ustadz Abdullah Zaen"
                className="w-full px-3.5 py-2.5 rounded-xl border border-humaira-gold/30 text-xs font-bold text-humaira-plum bg-humaira-cream/30 focus:outline-none focus:ring-2 focus:ring-humaira-gold/40"
              />
            </div>

            {/* Description Input */}
            <div>
              <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                Deskripsi Video (Dilengkapi Dalil & Ringkasan):
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tuliskan deskripsi ceramah, poin penting kajian, dan referensi dalil..."
                className="w-full p-3.5 rounded-xl border border-humaira-gold/30 text-xs leading-relaxed text-humaira-plum bg-humaira-cream/20 focus:outline-none focus:ring-2 focus:ring-humaira-gold/40"
              />
            </div>

            {/* Tags & Privacy Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                  Tags (Pisahkan dengan koma):
                </label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-humaira-plumMuted mb-1">
                  Status Privasi Video:
                </label>
                <select
                  value={privacyStatus}
                  onChange={(e) => setPrivacyStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-humaira-gold/30 text-xs bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40 font-semibold"
                >
                  <option value="public">Publik (Bisa ditonton semua orang)</option>
                  <option value="unlisted">Tidak Publik (Hanya yang memiliki link)</option>
                  <option value="private">Pribadi (Hanya akun pengunggah)</option>
                </select>
              </div>
            </div>

            {/* Upload Progress Bar (when uploading or paused) */}
            {(loading || progressPercent > 0) && (
              <div className="p-4 rounded-2xl bg-humaira-goldLight/30 border border-humaira-gold/30 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-humaira-plum">
                  <span className="flex items-center gap-1.5">
                    {loading ? (
                      <RefreshCw className="w-3.5 h-3.5 text-humaira-goldDark animate-spin" />
                    ) : (
                      <Pause className="w-3.5 h-3.5 text-amber-600" />
                    )}
                    <span>{statusMessage || "Memproses..."}</span>
                  </span>
                  <span>{progressPercent}%</span>
                </div>

                <div className="w-full h-3 bg-humaira-cream/70 rounded-full overflow-hidden border border-humaira-gold/30">
                  <div
                    className="h-full bg-gradient-to-r from-humaira-gold via-red-500 to-red-600 transition-all duration-300 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-humaira-plumMuted">
                    Chunk Protocol (5 MB/chunk) • Terlindungi dari batas timeout Vercel
                  </span>
                  {loading && (
                    <button
                      type="button"
                      onClick={handleCancelUpload}
                      className="text-[11px] font-bold text-rose-700 hover:underline"
                    >
                      Jeda Upload
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleStartUpload}
                disabled={loading || !selectedFile}
                className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white font-bold text-sm shadow-md hover:shadow-card hover:opacity-95 transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Sedang Mengunggah ({progressPercent}%)...</span>
                  </>
                ) : (
                  <>
                    <Youtube className="w-4 h-4" />
                    <span>
                      {bytesUploaded > 0 ? "Lanjutkan Upload Video" : "Mulai Upload ke YouTube"}
                    </span>
                  </>
                )}
              </button>

              {bytesUploaded > 0 && !loading && (
                <button
                  type="button"
                  onClick={handleResetSession}
                  className="px-4 py-3.5 rounded-2xl border border-humaira-gold/40 text-humaira-plum text-xs font-semibold hover:bg-humaira-goldLight/40 transition-all flex items-center gap-1.5"
                  title="Ulangi dari awal"
                >
                  <RotateCcw className="w-4 h-4 text-humaira-goldDark" />
                  <span>Reset Sesi</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Section: Info & Result Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-humaira-gold/30 shadow-soft space-y-4">
            <h3 className="text-sm font-bold font-serif text-humaira-plum pb-3 border-b border-humaira-gold/15">
              Info YouTube Resumable Protocol
            </h3>

            <div className="space-y-3 text-xs text-humaira-plumMuted">
              <div className="p-3 rounded-xl bg-humaira-cream/50 border border-humaira-gold/15">
                <span className="font-bold text-humaira-plum block mb-1">
                  1. Arsitektur Langsung ke Google:
                </span>
                <span>
                  Video tidak melalui server Vercel (melewati limit 4.5 MB), melainkan ditransfer per chunk 5 MB langsung ke server Google.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-humaira-cream/50 border border-humaira-gold/15">
                <span className="font-bold text-humaira-plum block mb-1">
                  2. Tahan Terputus (Resumable):
                </span>
                <span>
                  Jika koneksi wifi/data terputus di tengah jalan, proses dapat dilanjutkan dari posisi byte terakhir tanpa mengulang dari 0%.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-humaira-cream/50 border border-humaira-gold/15">
                <span className="font-bold text-humaira-plum block mb-1">
                  3. Kategori & Lisensi:
                </span>
                <span>Category ID 22 (&quot;People & Blogs&quot;), Bahasa Indonesia (id), Made for Kids = false.</span>
              </div>
            </div>

            {uploadNotice && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs">
                {uploadNotice}
              </div>
            )}

            {/* Result Box */}
            {uploadSuccess && isSimulationResult && (
              <div className="p-5 rounded-2xl bg-amber-50 border border-amber-300 text-center space-y-2 animate-fade-in">
                <span className="inline-block px-3 py-1 rounded-full bg-amber-200 text-amber-900 text-xs font-extrabold tracking-wider">
                  SIMULASI
                </span>
                <p className="text-xs font-semibold text-amber-900">
                  Mode SIMULASI selesai. Tidak ada video yang diunggah ke YouTube.
                </p>
              </div>
            )}

            {uploadSuccess && !isSimulationResult && (
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2.5 animate-fade-in">
                <span className="text-3xl">🎉</span>
                <p className="text-xs font-bold text-emerald-900">
                  Alhamdulillah! Video Berhasil Terbit ke YouTube!
                </p>
                {publishedVideoId && (
                  <p className="text-[11px] font-mono text-emerald-800 bg-emerald-100/60 py-1 px-2 rounded-lg">
                    Video ID: {publishedVideoId}
                  </p>
                )}
                <a
                  href={publishedVideoUrl || "https://youtube.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs shadow hover:bg-red-700 transition-all mt-1"
                >
                  <span>Buka Video di YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
