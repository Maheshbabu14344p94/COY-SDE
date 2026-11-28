import { NextResponse } from "next/server";
import { getUnseenFeed, resetStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    resetStore();
    const profiles = getUnseenFeed();
    return NextResponse.json({
      reset: true,
      profiles,
      remainingCount: profiles.length,
    });
  } catch (error) {
    console.error("POST /api/reset failed:", error);
    return NextResponse.json(
      { error: "Failed to reset demo data" },
      { status: 500 }
    );
  }
}
