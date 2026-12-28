import { NextRequest, NextResponse } from "next/server";
import { isAdminPasswordConfigured, isAuthenticatedRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return NextResponse.json({
    authenticated: isAuthenticatedRequest(req),
    adminPasswordConfigured: isAdminPasswordConfigured(),
  });
}
