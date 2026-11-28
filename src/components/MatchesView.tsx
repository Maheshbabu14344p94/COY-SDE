"use client";

import React from "react";
import { ArrowLeft, Heart, Lock, MapPin, Sparkles } from "lucide-react";
import { MatchRecord } from "@/lib/types";

interface MatchesViewProps {
  matches: MatchRecord[];
  onBackToSwipe: () => void;
}

export default function MatchesView({
  matches,
  onBackToSwipe,
}: MatchesViewProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Sub-header */}
      <div className="flex items-center justify-between pb-3">
        <button
          onClick={onBackToSwipe}
          className="inline-flex items-center gap-1.5 rounded-full border border-coy-border bg-coy-card px-3 py-1.5 text-xs font-medium text-white/80 transition hover:border-white/25 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Cards</span>
        </button>

        <span className="text-xs font-semibold text-coy-pink">
          {matches.length} Mutual {matches.length === 1 ? "Match" : "Matches"}
        </span>
      </div>

      {/* Coy Privacy Guarantee Banner */}
      <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-coy-border bg-coy-card/80 p-3 text-xs text-white/70">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-coy-pink" />
        <p>
          <span className="font-semibold text-white">Coy Privacy Promise:</span>{" "}
          Only mutual likes ever appear here. Unreciprocated likes remain
          completely hidden on both sides.
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-dashed border-coy-border bg-coy-card/40 p-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-coy-pink/15 text-coy-pink">
            <Heart className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-white">
            No mutual matches yet
          </h3>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-white/60">
            Swipe right on profiles you genuinely like. If they’ve liked you
            too, you’ll match instantly.
          </p>
          <button
            onClick={onBackToSwipe}
            className="mt-5 rounded-full bg-coy-pink px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-coy-pink/25 transition hover:opacity-90"
          >
            Start Swiping
          </button>
        </div>
      ) : (
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {matches.map((item) => (
            <div
              key={item.profileId}
              className="flex items-center gap-3.5 rounded-2xl border border-coy-border bg-coy-card p-3 transition hover:border-coy-pink/40"
            >
              <img
                src={item.profile.photo}
                alt={item.profile.name}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-coy-pink/40"
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="truncate text-sm font-bold text-white">
                    {item.profile.name}, {item.profile.age}
                  </h4>
                  <span className="inline-flex items-center gap-1 rounded-full bg-coy-mint/15 px-2 py-0.5 text-[10px] font-semibold text-coy-mint">
                    <Sparkles className="h-2.5 w-2.5" />
                    Mutual
                  </span>
                </div>

                <div className="mt-0.5 flex items-center gap-1 text-xs text-white/60">
                  <MapPin className="h-3 w-3 shrink-0 text-coy-pink" />
                  <span className="truncate">{item.profile.cityOrCollege}</span>
                </div>

                <p className="mt-1 line-clamp-1 text-xs text-white/75">
                  {item.profile.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
