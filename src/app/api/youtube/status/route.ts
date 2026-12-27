import { NextResponse } from "next/server";
import { getRuntimeEnvironment, resolveGeminiApiKey } from "@/lib/env";

export const dynamic = "force-dynamic";

const REQUIRED_YOUTUBE_VARS = [
  "YOUTUBE_CLIENT_ID",
  "YOUTUBE_CLIENT_SECRET",
  "YOUTUBE_REFRESH_TOKEN",
] as const;

const OPTIONAL_YOUTUBE_VARS = [
  "YOUTUBE_REDIRECT_URI",
  "YOUTUBE_API_KEY",
] as const;

export async function GET() {
  const { environment, isVercel } = getRuntimeEnvironment();

  const variables: Record<string, boolean> = {};
  const missingVariables: string[] = [];
  const optionalMissingVariables: string[] = [];

  for (const key of REQUIRED_YOUTUBE_VARS) {
    const hasValue = Boolean(process.env[key]?.trim());
    variables[key] = hasValue;
    if (!hasValue) missingVariables.push(key);
  }

  for (const key of OPTIONAL_YOUTUBE_VARS) {
    const hasValue = Boolean(process.env[key]?.trim());
    variables[key] = hasValue;
    if (!hasValue) optionalMissingVariables.push(key);
  }

  const gemini = resolveGeminiApiKey();
  const configured = missingVariables.length === 0;

  const message = configured
    ? `Semua variabel wajib YouTube tersedia pada lingkungan ${environment}.`
    : `Variabel YouTube berikut masih kosong pada lingkungan ${environment}: ${missingVariables.join(", ")}.`;

  return NextResponse.json({
    success: true,
    configured,
    environment,
    isVercel,
    missingVariables,
    optionalMissingVariables,
    variables,
    gemini: {
      configured: Boolean(gemini.apiKey),
      activeVariable: gemini.sourceEnvName,
    },
    message,
  });
}
