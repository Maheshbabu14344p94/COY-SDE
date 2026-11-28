import { NextResponse } from "next/server";
import { getMutualMatches } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const matches = getMutualMatches();
    return NextResponse.json({
      matches,
      count: matches.length,
    });
  } catch (error) {
    console.error("GET /api/matches failed:", error);
    return NextResponse.json(
      { error: "Failed to load matches" },
      { status: 500 }
    );
  }
}
