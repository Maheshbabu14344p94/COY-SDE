"use client";

import React, { useRef, useState } from "react";
import { MapPin, Sparkles } from "lucide-react";
import { PublicProfile, SwipeDirection } from "@/lib/types";

interface SwipeCardProps {
  profile: PublicProfile;
  isTop: boolean;
  stackIndex: number;
  programmaticExit: SwipeDirection | null;
  onSwipeComplete: (direction: SwipeDirection) => void;
}

const SWIPE_THRESHOLD = 110;

export default function SwipeCard({
  profile,
  isTop,
  stackIndex,
  programmaticExit,
  onSwipeComplete,
}: SwipeCardProps) {
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [flyOutDir, setFlyOutDir] = useState<SwipeDirection | null>(null);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);
  const committedRef = useRef(false);

  const effectiveExit = flyOutDir || (isTop ? programmaticExit : null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isTop || effectiveExit || committedRef.current) return;
    // Ignore clicks on interactive elements if any
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    startPointRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !startPointRef.current || !isTop) return;
    const dx = e.clientX - startPointRef.current.x;
    const dy = (e.clientY - startPointRef.current.y) * 0.35;
    setDragOffset({ x: dx, y: dy });
  };

  const handlePointerUp = () => {
    if (!isDragging || !isTop) return;
    setIsDragging(false);
    startPointRef.current = null;

    if (dragOffset.x > SWIPE_THRESHOLD && !committedRef.current) {
      committedRef.current = true;
      setFlyOutDir("like");
      setTimeout(() => onSwipeComplete("like"), 260);
    } else if (dragOffset.x < -SWIPE_THRESHOLD && !committedRef.current) {
      committedRef.current = true;
      setFlyOutDir("pass");
      setTimeout(() => onSwipeComplete("pass"), 260);
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  // Compute visual transforms
  let translateX = dragOffset.x;
  let translateY = dragOffset.y;
  let rotateDeg = dragOffset.x * 0.055;
  let opacity = 1;

  if (effectiveExit === "like") {
    translateX = 560;
    translateY = 40;
    rotateDeg = 22;
    opacity = 0;
  } else if (effectiveExit === "pass") {
    translateX = -560;
    translateY = 40;
    rotateDeg = -22;
    opacity = 0;
  }

  const likeBadgeOpacity =
    effectiveExit === "like"
      ? 1
      : Math.min(1, Math.max(0, (dragOffset.x - 24) / 85));

  const passBadgeOpacity =
    effectiveExit === "pass"
      ? 1
      : Math.min(1, Math.max(0, (-dragOffset.x - 24) / 85));

  const scale = isTop ? 1 : Math.max(0.92, 1 - stackIndex * 0.04);
  const stackOffsetY = isTop ? 0 : stackIndex * 10;

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        transform: isTop
          ? `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg)`
          : `translate3d(0, ${stackOffsetY}px, 0) scale(${scale})`,
        opacity: isTop ? opacity : Math.max(0.5, 1 - stackIndex * 0.25),
        zIndex: 30 - stackIndex,
        transition: isDragging
          ? "none"
          : "transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease",
        touchAction: "none",
      }}
      className={`absolute inset-0 select-none overflow-hidden rounded-3xl border border-coy-border bg-coy-card shadow-2xl ${
        isTop ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"
      }`}
    >
      {/* Profile Photo */}
      <img
        src={profile.photo}
        alt={`${profile.name}, ${profile.age}`}
        draggable={false}
        className="h-full w-full object-cover"
      />

      {/* Top subtle vignette */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />

      {/* Bottom readability gradient */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black via-black/85 to-transparent" />

      {/* LIKE Stamp */}
      {isTop && likeBadgeOpacity > 0.02 && (
        <div
          style={{ opacity: likeBadgeOpacity }}
          className="pointer-events-none absolute left-6 top-8 -rotate-12 rounded-xl border-[3px] border-coy-mint bg-black/40 px-4 py-1.5 backdrop-blur-sm"
        >
          <span className="text-2xl font-black tracking-widest text-coy-mint">
            CRUSH
          </span>
        </div>
      )}

      {/* PASS Stamp */}
      {isTop && passBadgeOpacity > 0.02 && (
        <div
          style={{ opacity: passBadgeOpacity }}
          className="pointer-events-none absolute right-6 top-8 rotate-12 rounded-xl border-[3px] border-rose-500 bg-black/40 px-4 py-1.5 backdrop-blur-sm"
        >
          <span className="text-2xl font-black tracking-widest text-rose-500">
            PASS
          </span>
        </div>
      )}

      {/* Profile Metadata Overlay */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2.5 p-5 text-white">
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <h2 className="text-2xl font-bold tracking-tight">
                {profile.name}
              </h2>
              <span className="text-xl font-medium text-white/80">
                {profile.age}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-white/75">
              <MapPin className="h-3.5 w-3.5 text-coy-pink" />
              <span>{profile.cityOrCollege}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-coy-pink" />
            <span>Private</span>
          </div>
        </div>

        <p className="line-clamp-3 text-sm leading-relaxed text-white/85">
          {profile.bio}
        </p>

        {/* Interest Pills */}
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {profile.interests.map((interest) => (
            <span
              key={interest}
              className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-white/90 backdrop-blur-sm"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
