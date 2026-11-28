import fs from "fs";
import path from "path";
import {
  MatchRecord,
  PublicProfile,
  SeedProfile,
  StoreState,
  SwipeDirection,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const SEED_PATH = path.join(DATA_DIR, "profiles.seed.json");
const STATE_PATH = path.join(DATA_DIR, "state.json");

const DEFAULT_STATE: StoreState = {
  currentUserId: "user_self",
  swipes: {},
  matches: [],
};

/**
 * Strips server-only mutual-intent flags (`hasLikedCurrentUser`) so the client
 * can NEVER inspect network payloads to see who liked them before a mutual match.
 */
export function sanitizeProfile(profile: SeedProfile): PublicProfile {
  const { hasLikedCurrentUser: _hidden, ...publicFields } = profile;
  return publicFields;
}

export function loadSeedProfiles(seedPath: string = SEED_PATH): SeedProfile[] {
  const raw = fs.readFileSync(seedPath, "utf-8");
  return JSON.parse(raw) as SeedProfile[];
}

export function readState(statePath: string = STATE_PATH): StoreState {
  try {
    if (!fs.existsSync(statePath)) {
      writeState(DEFAULT_STATE, statePath);
      return structuredClone(DEFAULT_STATE);
    }
    const raw = fs.readFileSync(statePath, "utf-8");
    const parsed = JSON.parse(raw) as StoreState;
    return {
      currentUserId: parsed.currentUserId || "user_self",
      swipes: parsed.swipes || {},
      matches: Array.isArray(parsed.matches) ? parsed.matches : [],
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function writeState(state: StoreState, statePath: string = STATE_PATH): void {
  const dir = path.dirname(statePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  // Atomic write via temp file + rename to prevent partial JSON corruption
  const tmpPath = `${statePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), "utf-8");
  fs.renameSync(tmpPath, statePath);
}

/**
 * Returns only profiles that the logged-in user has NOT yet swiped on,
 * stripped of `hasLikedCurrentUser`.
 */
export function getUnseenFeed(
  seedPath: string = SEED_PATH,
  statePath: string = STATE_PATH
): PublicProfile[] {
  const profiles = loadSeedProfiles(seedPath);
  const state = readState(statePath);
  const swipedIds = new Set(Object.keys(state.swipes));

  return profiles
    .filter((p) => !swipedIds.has(p.id))
    .map(sanitizeProfile);
}

export interface SwipeResult {
  recorded: boolean;
  alreadySwiped?: boolean;
  matched: boolean;
  match?: MatchRecord;
}

/**
 * Records a swipe ("like" or "pass").
 * - Idempotent: if already swiped, refuses to overwrite or re-trigger match.
 * - Mutual-only: a match occurs ONLY when direction === "like" AND target.hasLikedCurrentUser === true.
 * - Zero leakage: on "pass" or unreciprocated "like", returns `{ recorded: true, matched: false }`
 *   with zero indication of whether the other person liked the user.
 */
export function recordSwipe(
  profileId: string,
  direction: SwipeDirection,
  seedPath: string = SEED_PATH,
  statePath: string = STATE_PATH
): SwipeResult {
  if (direction !== "like" && direction !== "pass") {
    throw new Error("Invalid swipe direction. Must be 'like' or 'pass'.");
  }

  const profiles = loadSeedProfiles(seedPath);
  const target = profiles.find((p) => p.id === profileId);
  if (!target) {
    throw new Error(`Profile not found: ${profileId}`);
  }

  const state = readState(statePath);

  // Enforce invariant: a profile swiped on can never be swiped again
  if (state.swipes[profileId]) {
    const existingMatch = state.matches.find((m) => m.profileId === profileId);
    return {
      recorded: false,
      alreadySwiped: true,
      matched: Boolean(existingMatch),
      ...(existingMatch
        ? {
            match: {
              profileId,
              matchedAt: existingMatch.matchedAt,
              profile: sanitizeProfile(target),
            },
          }
        : {}),
    };
  }

  const now = new Date().toISOString();
  state.swipes[profileId] = {
    profileId,
    direction,
    timestamp: now,
  };

  const isMutualMatch = direction === "like" && target.hasLikedCurrentUser === true;

  if (isMutualMatch) {
    state.matches.unshift({
      profileId,
      matchedAt: now,
    });
  }

  writeState(state, statePath);

  if (isMutualMatch) {
    return {
      recorded: true,
      matched: true,
      match: {
        profileId,
        matchedAt: now,
        profile: sanitizeProfile(target),
      },
    };
  }

  return {
    recorded: true,
    matched: false,
  };
}

/**
 * Returns all mutual matches hydrated with sanitized profile data.
 */
export function getMutualMatches(
  seedPath: string = SEED_PATH,
  statePath: string = STATE_PATH
): MatchRecord[] {
  const profiles = loadSeedProfiles(seedPath);
  const profileMap = new Map(profiles.map((p) => [p.id, p]));
  const state = readState(statePath);

  const results: MatchRecord[] = [];
  for (const m of state.matches) {
    const profile = profileMap.get(m.profileId);
    // Double-verify mutual invariant at read time
    if (
      profile &&
      profile.hasLikedCurrentUser === true &&
      state.swipes[m.profileId]?.direction === "like"
    ) {
      results.push({
        profileId: m.profileId,
        matchedAt: m.matchedAt,
        profile: sanitizeProfile(profile),
      });
    }
  }
  return results;
}

/**
 * Helper for demo/testing to reset swipes and matches cleanly.
 */
export function resetStore(statePath: string = STATE_PATH): void {
  writeState(structuredClone(DEFAULT_STATE), statePath);
}
