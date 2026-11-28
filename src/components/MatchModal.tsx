"use client";

import React from "react";
import { Heart, MessageCircleHeart, ShieldCheck, X } from "lucide-react";
import { MatchRecord } from "@/lib/types";

interface MatchModalProps {
  match: MatchRecord | null;
  onClose: () => void;
  onViewMatches: () => void;
}

export default function MatchModal({
  match,
  onClose,
  onViewMatches,
}: MatchModalProps) {
  if (!match) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
    >
      <div className="animate-pop-in relative w-full max-w-sm overflow-hidden rounded-3xl border border-coy-pink/40 bg-gradient-to-b from-[#1E1428] via-coy-card to-coy-bg p-6 text-center shadow-[0_0_60px_rgba(255,77,141,0.28)]">
        <button
          onClick={onClose}
          aria-label="Close match modal"
          className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white/70 transition hover:bg-white/20 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Coy Mutual Badge */}
        <div className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full border border-coy-pink/30 bg-coy-pink/15 px-3 py-1 text-xs font-semibold text-coy-pink">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Mutual Crush Confirmed</span>
        </div>

        {/* Avatar Pair */}
        <div className="relative mx-auto my-3 flex h-28 items-center justify-center">
          <div className="h-24 w-24 -translate-x-3 overflow-hidden rounded-full border-2 border-white/80 bg-gradient-to-br from-coy-pink to-coy-purple shadow-lg">
            <div className="flex h-full w-full items-center justify-center text-lg font-bold text-white">
              You
            </div>
          </div>

          <div className="z-10 -mx-3 flex h-10 w-10 items-center justify-center rounded-full bg-coy-pink text-white shadow-lg ring-4 ring-[#1B1424]">
            <Heart className="h-5 w-5 fill-current" />
          </div>

          <div className="h-24 w-24 translate-x-3 overflow-hidden rounded-full border-2 border-coy-pink shadow-lg">
            <img
              src={match.profile.photo}
              alt={match.profile.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <h2
          id="match-modal-title"
          className="mt-2 bg-gradient-to-r from-white via-pink-200 to-coy-pink bg-clip-text text-3xl font-extrabold tracking-tight text-transparent"
        >
          It’s a match!
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-white/75">
          You and <span className="font-semibold text-white">{match.profile.name}</span> both
          secretly liked each other. Neither of you knew until right now.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            onClick={onViewMatches}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-coy-pink to-coy-purple px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-coy-pink/25 transition hover:opacity-95 active:scale-[0.99]"
          >
            <MessageCircleHeart className="h-4 w-4" />
            <span>View Mutual Matches</span>
          </button>

          <button
            onClick={onClose}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            Keep Discovering
          </button>
        </div>
      </div>
    </div>
  );
}
