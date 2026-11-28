import { NextResponse } from "next/server";
import { getUnseenFeed } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const profiles = getUnseenFeed();
    return NextResponse.json({
      profiles,
      remainingCount: profiles.length,
    });
  } catch (error) {
    console.error("GET /api/feed failed:", error);
    return NextResponse.json(
      { error: "Failed to load discovery feed" },
      { status: 500 }
    );
  }
}
