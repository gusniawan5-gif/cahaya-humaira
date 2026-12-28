"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Navigation, { TabKey } from "@/components/Navigation";
import DashboardTab from "@/components/DashboardTab";
import LoginForm from "@/components/LoginForm";
import ContentGeneratorTab from "@/components/ContentGeneratorTab";
import VideoEditorTab from "@/components/VideoEditorTab";
import InstagramPoster from "@/components/InstagramPoster";
import YouTubePoster from "@/components/YouTubePoster";
import SchedulerTab from "@/components/SchedulerTab";
import SettingsTab from "@/components/SettingsTab";
import { ScheduledPost, ApiSettings, Platform, YouTubeStatus } from "@/types";
import { PRESET_THEMES, DEFAULT_HASHTAGS } from "@/lib/islamicTemplates";

const STORAGE_KEY_POSTS = "cahaya_humaira_scheduled_posts";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");

  // Shared Video & Content State across tabs
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoTitle, setVideoTitle] = useState<string>(
    "🌸 Menemukan Ketenangan di Tengah Badai Ujian | Cahaya Humaira"
  );
  const [videoCaption, setVideoCaption] = useState<string>(
    PRESET_THEMES[0].sampleCaption + "\n\n" + DEFAULT_HASHTAGS.join(" ")
  );
  const [thumbnailDataUrl, setThumbnailDataUrl] = useState<string | null>(null);

  // Scheduled Posts State
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);

  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [youtubeStatus, setYoutubeStatus] = useState<YouTubeStatus | null>(null);

  // Secure API Settings State (holds configuration status and masked previews)
  const [apiSettings, setApiSettings] = useState<ApiSettings>({
    instagramConfigured: false,
    youtubeConfigured: false,
    geminiConfigured: false,
    adminConfigured: false,
    instagramBusinessId: "",
    facebookPageId: "",
    youtubeClientId: "",
    youtubeApiKey: "",
    maskedInstagramToken: "",
    maskedYoutubeSecret: "",
    maskedYoutubeRefreshToken: "",
    maskedGeminiKey: "",
  });

  const loadServerStatus = () => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.success) {
          setApiSettings((prev) => ({ ...prev, ...data }));
        }
      })
      .catch((err) => console.warn("Failed to load settings:", err));

    fetch("/api/youtube/status")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.success) {
          setYoutubeStatus(data);
        }
      })
      .catch((err) => console.warn("Failed to load YouTube status:", err));
  };

  // Load Initial Data on Mount (localStorage & auth session)
  useEffect(() => {
    // 1. Load scheduled posts from localStorage
    try {
      const saved = localStorage.getItem(STORAGE_KEY_POSTS);
      if (saved) {
        setScheduledPosts(JSON.parse(saved));
      } else {
        const initialMock: ScheduledPost[] = [
          {
            id: "ch-sample-1",
            title: "🌸 Rahasia Keteguhan Hati Muslimah di Tengah Ujian",
            caption: PRESET_THEMES[0].sampleCaption,
            scheduledTime: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
            platforms: "both",
            status: "terjadwal",
            createdAt: new Date().toISOString(),
          },
          {
            id: "ch-sample-2",
            title: "✨ Istiqomah di Jalan Hijrah & Menjaga Tutur Kata",
            caption: PRESET_THEMES[1].sampleCaption,
            scheduledTime: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
            platforms: "instagram",
            status: "terjadwal",
            createdAt: new Date().toISOString(),
          },
        ];
        setScheduledPosts(initialMock);
        localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(initialMock));
      }
    } catch (e) {
      console.warn("Could not read localStorage", e);
    }

    // 2. Check admin session before loading server status
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        const isAuthed = Boolean(data?.authenticated);
        setAuthenticated(isAuthed);
        setAuthChecked(true);
        if (isAuthed) {
          loadServerStatus();
        }
      })
      .catch(() => {
        setAuthenticated(false);
        setAuthChecked(true);
      });
  }, []);

  const saveScheduledPosts = (updated: ScheduledPost[]) => {
    setScheduledPosts(updated);
    try {
      localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(updated));
    } catch (e) {
      console.warn("Could not write to localStorage", e);
    }
  };

  const handleAddSchedule = (postData: Omit<ScheduledPost, "id" | "createdAt">) => {
    const newPost: ScheduledPost = {
      ...postData,
      id: `post_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      createdAt: new Date().toISOString(),
      thumbnailDataUrl: thumbnailDataUrl || undefined,
    };
    saveScheduledPosts([newPost, ...scheduledPosts]);
  };

  const handleDeleteSchedule = (id: string) => {
    saveScheduledPosts(scheduledPosts.filter((p) => p.id !== id));
  };

  const handleApplyCaptionToEditor = (caption: string, title: string) => {
    setVideoCaption(caption);
    setVideoTitle(title);
    setActiveTab("editor");
  };

  const handleNavigateToPoster = (platform: "instagram" | "youtube" | "both") => {
    if (platform === "instagram") setActiveTab("instagram");
    else if (platform === "youtube") setActiveTab("youtube");
    else setActiveTab("scheduler");
  };

  const handleSelectPostForPublish = (post: ScheduledPost) => {
    setVideoTitle(post.title);
    setVideoCaption(post.caption);
    if (post.platforms === "instagram") {
      setActiveTab("instagram");
    } else if (post.platforms === "youtube") {
      setActiveTab("youtube");
    } else {
      setActiveTab("instagram");
    }
  };

  const handlePostPublished = (platform: "instagram" | "youtube", mediaId: string) => {
    const updated = scheduledPosts.map((p) => {
      if (p.title === videoTitle) {
        return {
          ...p,
          status: "dipublikasikan" as const,
          publishedAt: new Date().toISOString(),
          ...(platform === "instagram" ? { instagramMediaId: mediaId } : { youtubeId: mediaId }),
        };
      }
      return p;
    });
    saveScheduledPosts(updated);
  };

  const handleRefreshSettings = async (): Promise<void> => {
    loadServerStatus();
  };

  const handleSaveApiSettings = async (
    newSettings: ApiSettings,
    adminSecretKey?: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminSecretKey || "",
        },
        body: JSON.stringify({
          ...newSettings,
          adminSecret: adminSecretKey,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        // Refresh settings status from server
        const refreshRes = await fetch("/api/settings");
        const refreshData = await refreshRes.json();
        if (refreshData && refreshData.success) {
          setApiSettings(refreshData);
        }
        return { success: true, message: data.message };
      }
      return { success: false, message: data.error || "Gagal menyimpan konfigurasi." };
    } catch (e: any) {
      console.error(e);
      return { success: false, message: e.message || "Koneksi ke server terputus." };
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-humaira-cream flex items-center justify-center text-sm text-humaira-plum">
        Memeriksa sesi admin...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <LoginForm
        onSuccess={() => {
          setAuthenticated(true);
          loadServerStatus();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-humaira-cream flex flex-col font-sans selection:bg-humaira-goldLight selection:text-humaira-plum">
      {/* Top Header */}
      <Header />

      {/* Main Tab Navigation */}
      <Navigation
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        queueCount={scheduledPosts.filter((p) => p.status === "terjadwal").length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "dashboard" && (
          <DashboardTab
            scheduledPosts={scheduledPosts}
            apiSettings={apiSettings}
            youtubeStatus={youtubeStatus}
            onNavigate={(tab) => setActiveTab(tab)}
            onSelectPostForPublish={handleSelectPostForPublish}
          />
        )}

        {activeTab === "generator" && (
          <ContentGeneratorTab onApplyCaptionToEditor={handleApplyCaptionToEditor} />
        )}

        {activeTab === "editor" && (
          <VideoEditorTab
            videoFile={videoFile}
            videoUrl={videoUrl}
            videoTitle={videoTitle}
            videoCaption={videoCaption}
            onVideoChange={(file, url) => {
              setVideoFile(file);
              setVideoUrl(url);
            }}
            onTitleChange={(title) => setVideoTitle(title)}
            onThumbnailGenerated={(dataUrl) => setThumbnailDataUrl(dataUrl)}
            onNavigateToPoster={handleNavigateToPoster}
          />
        )}

        {activeTab === "instagram" && (
          <InstagramPoster
            videoFile={videoFile}
            videoUrl={videoUrl}
            videoTitle={videoTitle}
            videoCaption={videoCaption}
            apiSettings={apiSettings}
            onNavigateToSettings={() => setActiveTab("settings")}
            onPostPublished={handlePostPublished}
          />
        )}

        {activeTab === "youtube" && (
          <YouTubePoster
            videoFile={videoFile}
            videoUrl={videoUrl}
            videoTitle={videoTitle}
            videoCaption={videoCaption}
            apiSettings={apiSettings}
            youtubeStatus={youtubeStatus}
            onNavigateToSettings={() => setActiveTab("settings")}
            onPostPublished={handlePostPublished}
          />
        )}

        {activeTab === "scheduler" && (
          <SchedulerTab
            scheduledPosts={scheduledPosts}
            videoTitle={videoTitle}
            videoCaption={videoCaption}
            videoUrl={videoUrl}
            videoFile={videoFile}
            onAddSchedule={handleAddSchedule}
            onDeleteSchedule={handleDeleteSchedule}
            onTriggerPublishNow={handleSelectPostForPublish}
          />
        )}

        {activeTab === "settings" && (
          <SettingsTab
            apiSettings={apiSettings}
            onSaveSettings={handleSaveApiSettings}
            onRefreshSettings={handleRefreshSettings}
          />
        )}
      </main>

      {/* Islamic Aesthetic Footer */}
      <footer className="mt-auto border-t border-humaira-gold/20 bg-white/80 backdrop-blur-sm py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-humaira-plumMuted">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Logo Cahaya Humaira"
              className="h-6 w-auto object-contain rounded-md"
            />
            <span className="font-serif font-bold text-humaira-plum">
              Cahaya Humaira - Dakwah Sunnah Keluarga
            </span>
            <span>&bull;</span>
            <span className="text-[11px] italic text-humaira-goldDark">
              Untuk Humaira rahimahallah
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-right text-[11px]">
            <span>
              Sepucuk Jambi Sembilan Lurah &bull; Menenun Pesan Kebaikan & Santun
            </span>
            <span className="hidden sm:inline text-humaira-gold/40">&bull;</span>
            <div className="flex items-center gap-3 font-medium">
              <Link
                href="/privacy"
                className="text-humaira-goldDark hover:text-humaira-plum underline underline-offset-2 transition-colors"
              >
                Privacy Policy (Kebijakan Privasi)
              </Link>
              <span className="text-humaira-gold/40">&bull;</span>
              <Link
                href="/terms"
                className="text-humaira-goldDark hover:text-humaira-plum underline underline-offset-2 transition-colors"
              >
                Terms (Syarat &amp; Ketentuan)
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
