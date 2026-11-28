"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Compass,
  Heart,
  Home,
  Loader2,
  RotateCcw,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import SwipeCard from "@/components/SwipeCard";
import MatchModal from "@/components/MatchModal";
import MatchesView from "@/components/MatchesView";
import { MatchRecord, PublicProfile, SwipeDirection } from "@/lib/types";

type MainTab = "home" | "discover";
type DiscoverSubView = "cards" | "matches";

export default function CoyApp() {
  const [activeTab, setActiveTab] = useState<MainTab>("discover");
  const [subView, setSubView] = useState<DiscoverSubView>("cards");

  const [feed, setFeed] = useState<PublicProfile[]>([]);
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [programmaticExit, setProgrammaticExit] =
    useState<SwipeDirection | null>(null);
  const [activeMatchModal, setActiveMatchModal] = useState<MatchRecord | null>(
    null
  );
  const [toastFeedback, setToastFeedback] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [feedRes, matchesRes] = await Promise.all([
        fetch("/api/feed", { cache: "no-store" }),
        fetch("/api/matches", { cache: "no-store" }),
      ]);
      const feedData = await feedRes.json();
      const matchesData = await matchesRes.json();

      setFeed(Array.isArray(feedData.profiles) ? feedData.profiles : []);
      setMatches(Array.isArray(matchesData.matches) ? matchesData.matches : []);
    } catch (err) {
      console.error("Failed to load initial Discover state:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const showToast = (msg: string) => {
    setToastFeedback(msg);
    setTimeout(() => {
      setToastFeedback((prev) => (prev === msg ? null : prev));
    }, 1400);
  };

  const handleSwipeCommit = useCallback(
    async (direction: SwipeDirection) => {
      if (isSubmitting || feed.length === 0) return;

      const currentProfile = feed[0];
      setIsSubmitting(true);
      setProgrammaticExit(null);

      // Optimistically advance deck so UI stays silky smooth
      setFeed((prev) => prev.slice(1));
      showToast(
        direction === "like"
          ? `Liked ${currentProfile.name}`
          : `Passed on ${currentProfile.name}`
      );

      try {
        const res = await fetch("/api/swipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profileId: currentProfile.id,
            direction,
          }),
        });
        const data = await res.json();

        if (data?.matched && data?.match) {
          setMatches((prev) => [
            data.match,
            ...prev.filter((m) => m.profileId !== data.match.profileId),
          ]);
          setActiveMatchModal(data.match);
        }
      } catch (err) {
        console.error("Swipe persistence failed:", err);
        // Re-sync from server on failure
        await fetchAll();
      } finally {
        setIsSubmitting(false);
      }
    },
    [feed, isSubmitting, fetchAll]
  );

  const triggerButtonSwipe = (direction: SwipeDirection) => {
    if (isSubmitting || feed.length === 0 || programmaticExit) return;
    setProgrammaticExit(direction);
    setTimeout(() => {
      handleSwipeCommit(direction);
    }, 240);
  };

  // Keyboard shortcuts for desktop accessibility (Left = Pass, Right = Like)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== "discover" || subView !== "cards" || activeMatchModal)
        return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        triggerButtonSwipe("pass");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        triggerButtonSwipe("like");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handleResetDemo = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/reset", { method: "POST" });
      const data = await res.json();
      setFeed(Array.isArray(data.profiles) ? data.profiles : []);
      setMatches([]);
      setSubView("cards");
      showToast("Demo deck reset (32 profiles)");
    } finally {
      setIsLoading(false);
    }
  };

  const visibleStack = feed.slice(0, 3);

  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col border-x border-coy-border/60 bg-coy-bg">
      {/* Top App Header */}
      <header className="flex items-center justify-between border-b border-coy-border/80 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-coy-pink to-coy-purple font-black text-white shadow-md shadow-coy-pink/20">
            c
          </div>
          <span className="text-lg font-extrabold tracking-tight">coy</span>
        </div>

        {activeTab === "discover" && (
          <div className="flex items-center gap-2">
            {/* Toggle between Swipe Cards and Mutual Matches */}
            <button
              onClick={() =>
                setSubView((v) => (v === "cards" ? "matches" : "cards"))
              }
              className={`relative inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                subView === "matches"
                  ? "border-coy-pink bg-coy-pink text-white"
                  : "border-coy-border bg-coy-card text-white/85 hover:border-coy-pink/50"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Matches</span>
              {matches.length > 0 && (
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    subView === "matches"
                      ? "bg-white text-coy-pink"
                      : "bg-coy-pink text-white"
                  }`}
                >
                  {matches.length}
                </span>
              )}
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="relative flex flex-1 flex-col overflow-hidden px-4 py-3">
        {activeTab === "home" ? (
          /* Blank Placeholder Home Tab per Assignment Specification */
          <div
            aria-label="Home Tab Placeholder"
            className="flex flex-1 flex-col items-center justify-center"
          />
        ) : isLoading ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-white/60">
            <Loader2 className="h-7 w-7 animate-spin text-coy-pink" />
            <p className="text-xs font-medium">Loading your Discover feed...</p>
          </div>
        ) : subView === "matches" ? (
          <MatchesView
            matches={matches}
            onBackToSwipe={() => setSubView("cards")}
          />
        ) : (
          /* Discover Swipe Experience */
          <div className="flex flex-1 flex-col">
            {/* Subtle status / feedback bar */}
            <div className="mb-2.5 flex h-6 items-center justify-between px-1 text-xs">
              <span className="font-medium text-white/50">
                {feed.length > 0
                  ? `${feed.length} profile${feed.length === 1 ? "" : "s"} nearby`
                  : "All caught up"}
              </span>

              {toastFeedback ? (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/90">
                  {toastFeedback}
                </span>
              ) : (
                <span className="text-[11px] text-white/40">
                  Swipe or use ← / →
                </span>
              )}
            </div>

            {/* Card Stack Container */}
            <div className="relative flex-1">
              {visibleStack.length > 0 ? (
                visibleStack
                  .map((profile, idx) => (
                    <SwipeCard
                      key={profile.id}
                      profile={profile}
                      isTop={idx === 0}
                      stackIndex={idx}
                      programmaticExit={idx === 0 ? programmaticExit : null}
                      onSwipeComplete={handleSwipeCommit}
                    />
                  ))
                  .reverse()
              ) : (
                /* Empty State when no profiles remain */
                <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-coy-border bg-coy-card/60 p-8 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-coy-pink/20 to-coy-purple/20 text-coy-pink">
                    <Sparkles className="h-7 w-7" />
                  </div>
                  <h2 className="text-lg font-bold text-white">
                    You’ve seen everyone for now
                  </h2>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-white/60">
                    Every profile you’ve swiped on is saved. Check your mutual
                    matches or reset the demo deck to test again.
                  </p>

                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                    <button
                      onClick={() => setSubView("matches")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-coy-pink px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-coy-pink/25 transition hover:opacity-90"
                    >
                      <Heart className="h-3.5 w-3.5 fill-current" />
                      <span>View Matches ({matches.length})</span>
                    </button>

                    <button
                      onClick={handleResetDemo}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-coy-border bg-white/5 px-4 py-2.5 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Demo Deck</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons (Desktop & Tap Accessibility) */}
            {visibleStack.length > 0 && (
              <div className="mt-4 flex items-center justify-center gap-6 pb-1">
                <button
                  type="button"
                  onClick={() => triggerButtonSwipe("pass")}
                  disabled={isSubmitting || Boolean(programmaticExit)}
                  aria-label="Pass"
                  className="flex h-15 w-15 items-center justify-center rounded-full border border-rose-500/30 bg-coy-card p-4 text-rose-500 shadow-lg transition hover:scale-105 hover:border-rose-500 hover:bg-rose-500/10 active:scale-95 disabled:opacity-40"
                >
                  <X className="h-7 w-7 stroke-[2.5]" />
                </button>

                <button
                  type="button"
                  onClick={() => triggerButtonSwipe("like")}
                  disabled={isSubmitting || Boolean(programmaticExit)}
                  aria-label="Like"
                  className="flex h-15 w-15 items-center justify-center rounded-full border border-coy-mint/30 bg-coy-card p-4 text-coy-mint shadow-lg transition hover:scale-105 hover:border-coy-mint hover:bg-coy-mint/10 active:scale-95 disabled:opacity-40"
                >
                  <Heart className="h-7 w-7 fill-current" />
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Tab Bar: Home (blank placeholder) + Discover */}
      <nav
        aria-label="Primary Navigation"
        className="grid grid-cols-2 border-t border-coy-border/80 bg-coy-bg/95 px-6 py-2.5 backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-xs font-medium transition ${
            activeTab === "home"
              ? "text-white"
              : "text-white/45 hover:text-white/75"
          }`}
        >
          <Home className="h-5 w-5" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("discover")}
          className={`relative flex flex-col items-center justify-center gap-1 py-1 text-xs font-medium transition ${
            activeTab === "discover"
              ? "text-coy-pink"
              : "text-white/45 hover:text-white/75"
          }`}
        >
          <Compass className="h-5 w-5" />
          <span>Discover</span>
        </button>
      </nav>

      {/* Mutual Match Celebration Modal */}
      <MatchModal
        match={activeMatchModal}
        onClose={() => setActiveMatchModal(null)}
        onViewMatches={() => {
          setActiveMatchModal(null);
          setSubView("matches");
        }}
      />
    </div>
  );
}
