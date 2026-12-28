export type Platform = "instagram" | "youtube" | "both";

export type ScheduleStatus = "terjadwal" | "dipublikasikan" | "gagal" | "draf";

export interface ScheduledPost {
  id: string;
  title: string;
  caption: string;
  videoUrl?: string; // object URL or data
  videoFileName?: string;
  videoSizeMb?: number;
  videoDurationSeconds?: number;
  thumbnailDataUrl?: string;
  scheduledTime: string; // ISO string
  platforms: Platform;
  status: ScheduleStatus;
  createdAt: string;
  publishedAt?: string;
  errorLog?: string;
  youtubeId?: string;
  instagramMediaId?: string;
}

export interface ApiSettings {
  // Safe status flags (never raw tokens sent to client)
  instagramConfigured: boolean;
  youtubeConfigured: boolean;
  geminiConfigured: boolean;
  geminiKeySource?: "GEMINI_API_KEY" | "GOOGLE_GENERATIVE_AI_API_KEY" | null;
  adminConfigured?: boolean;

  // Masked previews for secure UI display
  maskedInstagramToken?: string;
  instagramBusinessId?: string;
  facebookPageId?: string;
  youtubeApiKey?: string;
  youtubeClientId?: string;
  maskedYoutubeSecret?: string;
  maskedYoutubeRefreshToken?: string;
  maskedGeminiKey?: string;

  // Optional fields for form updates
  instagramAccessToken?: string;
  youtubeClientSecret?: string;
  youtubeRefreshToken?: string;
  geminiApiKey?: string;
  adminSecret?: string;
  isVercel?: boolean;
  environment?: "vercel" | "local" | "production";
  variablesStatus?: Record<string, boolean>;
}

export interface DakwahTheme {
  id: string;
  name: string;
  emoji: string;
  description: string;
  dalil: {
    arabic: string;
    translation: string;
    source: string;
  };
  sampleCaption: string;
}

export interface YouTubeStatus {
  success: boolean;
  connected: boolean;
  configured: boolean;
  environment: "production" | "preview" | "development";
  isVercel: boolean;
  channelTitle: string | null;
  channelId: string | null;
  googleError: string | null;
  missingVariables: string[];
  optionalMissingVariables: string[];
  message: string;
}

export interface PublishLog {
  step: number;
  title: string;
  status: "idle" | "loading" | "success" | "error";
  message: string;
  timestamp: string;
}
