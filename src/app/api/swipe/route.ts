import { NextRequest, NextResponse } from "next/server";
import { recordSwipe } from "@/lib/store";
import { SwipeDirection } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const profileId = typeof body?.profileId === "string" ? body.profileId.trim() : "";
    const direction = body?.direction as SwipeDirection;

    if (!profileId) {
      return NextResponse.json(
        { error: "profileId is required" },
        { status: 400 }
      );
    }

    if (direction !== "like" && direction !== "pass") {
      return NextResponse.json(
        { error: "direction must be 'like' or 'pass'" },
        { status: 400 }
      );
    }

    const result = recordSwipe(profileId, direction);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to record swipe";
    const status = message.startsWith("Profile not found") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
