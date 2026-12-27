export type GeminiEnvKeyName = "GEMINI_API_KEY" | "GOOGLE_GENERATIVE_AI_API_KEY";

/**
 * Resolves the Gemini API key in priority order:
 * 1. GEMINI_API_KEY
 * 2. GOOGLE_GENERATIVE_AI_API_KEY
 * Returns only the resolved value (server-side) and the variable name that matched.
 */
export function resolveGeminiApiKey(
  getEnvValue?: (key: string) => string
): {
  apiKey: string;
  sourceEnvName: GeminiEnvKeyName | null;
} {
  const read = getEnvValue ?? ((key: string) => process.env[key]?.trim() || "");

  const primary = read("GEMINI_API_KEY");
  if (primary) {
    return { apiKey: primary, sourceEnvName: "GEMINI_API_KEY" };
  }

  const secondary = read("GOOGLE_GENERATIVE_AI_API_KEY");
  if (secondary) {
    return { apiKey: secondary, sourceEnvName: "GOOGLE_GENERATIVE_AI_API_KEY" };
  }

  return { apiKey: "", sourceEnvName: null };
}

export type RuntimeEnvironment = "production" | "preview" | "development";

/**
 * Returns the current runtime environment ("production", "preview", or "development")
 * using Vercel's VERCEL_ENV when available, with NODE_ENV fallback.
 */
export function getRuntimeEnvironment(): {
  environment: RuntimeEnvironment;
  isVercel: boolean;
} {
  const vercelEnv = process.env.VERCEL_ENV?.trim();
  const isVercel = Boolean(process.env.VERCEL || vercelEnv);

  if (vercelEnv === "production" || vercelEnv === "preview" || vercelEnv === "development") {
    return { environment: vercelEnv, isVercel };
  }

  return {
    environment: process.env.NODE_ENV === "production" ? "production" : "development",
    isVercel,
  };
}
