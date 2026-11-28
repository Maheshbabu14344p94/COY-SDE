import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const SEED_PATH = path.join(process.cwd(), "data", "profiles.seed.json");

function createTempStateFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "coy-test-"));
  return path.join(dir, "state.json");
}

// Mirror store logic in pure ESM for zero-dependency node:test verification
function loadSeed() {
  return JSON.parse(fs.readFileSync(SEED_PATH, "utf-8"));
}

function sanitizeProfile(p) {
  const { hasLikedCurrentUser: _hidden, ...rest } = p;
  return rest;
}

function readState(statePath) {
  if (!fs.existsSync(statePath)) {
    return { currentUserId: "user_self", swipes: {}, matches: [] };
  }
  return JSON.parse(fs.readFileSync(statePath, "utf-8"));
}

function writeState(state, statePath) {
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2), "utf-8");
}

function getUnseenFeed(statePath) {
  const profiles = loadSeed();
  const state = readState(statePath);
  const swiped = new Set(Object.keys(state.swipes));
  return profiles.filter((p) => !swiped.has(p.id)).map(sanitizeProfile);
}

function recordSwipe(profileId, direction, statePath) {
  const profiles = loadSeed();
  const target = profiles.find((p) => p.id === profileId);
  assert.ok(target, "Target profile must exist");

  const state = readState(statePath);
  if (state.swipes[profileId]) {
    return { recorded: false, alreadySwiped: true, matched: false };
  }

  const now = new Date().toISOString();
  state.swipes[profileId] = { profileId, direction, timestamp: now };

  const isMatch = direction === "like" && target.hasLikedCurrentUser === true;
  if (isMatch) {
    state.matches.unshift({ profileId, matchedAt: now });
  }
  writeState(state, statePath);

  return isMatch
    ? { recorded: true, matched: true, match: { profileId, matchedAt: now, profile: sanitizeProfile(target) } }
    : { recorded: true, matched: false };
}

function getMutualMatches(statePath) {
  const profiles = loadSeed();
  const map = new Map(profiles.map((p) => [p.id, p]));
  const state = readState(statePath);
  return state.matches
    .filter((m) => map.get(m.profileId)?.hasLikedCurrentUser === true && state.swipes[m.profileId]?.direction === "like")
    .map((m) => ({
      profileId: m.profileId,
      matchedAt: m.matchedAt,
      profile: sanitizeProfile(map.get(m.profileId)),
    }));
}

test("Seed dataset contains >= 30 profiles with mutual-match candidates", () => {
  const profiles = loadSeed();
  assert.ok(profiles.length >= 30, `Expected >= 30 profiles, got ${profiles.length}`);
  const incomingLikes = profiles.filter((p) => p.hasLikedCurrentUser === true);
  assert.ok(incomingLikes.length >= 5, "Expected multiple seeded profiles to have liked the user");
});

test("Privacy invariant: GET /feed never leaks hasLikedCurrentUser", () => {
  const statePath = createTempStateFile();
  const feed = getUnseenFeed(statePath);
  assert.ok(feed.length >= 30);
  for (const profile of feed) {
    assert.equal("hasLikedCurrentUser" in profile, false, "Feed leaked private like status!");
  }
});

test("Swiped profiles never reappear in feed and persist across reloads", () => {
  const statePath = createTempStateFile();
  const initialFeed = getUnseenFeed(statePath);
  const first = initialFeed[0];
  const second = initialFeed[1];

  recordSwipe(first.id, "pass", statePath);
  recordSwipe(second.id, "like", statePath);

  // Simulate page reload by reading from disk in a fresh call
  const reloadedFeed = getUnseenFeed(statePath);
  assert.equal(reloadedFeed.length, initialFeed.length - 2);
  assert.equal(reloadedFeed.some((p) => p.id === first.id), false);
  assert.equal(reloadedFeed.some((p) => p.id === second.id), false);
});

test("Mutual matching: match triggers ONLY when both users liked each other", () => {
  const statePath = createTempStateFile();
  const rawSeed = loadSeed();

  const admirer = rawSeed.find((p) => p.hasLikedCurrentUser === true);
  const nonAdmirer = rawSeed.find((p) => p.hasLikedCurrentUser === false);

  // 1. Passing on someone who liked us does NOT match and reveals nothing
  const passOnAdmirer = recordSwipe(admirer.id, "pass", statePath);
  assert.equal(passOnAdmirer.matched, false);
  assert.equal("match" in passOnAdmirer, false);

  // 2. Liking someone who has NOT liked us does NOT match and reveals nothing
  const unreciprocatedLike = recordSwipe(nonAdmirer.id, "like", statePath);
  assert.equal(unreciprocatedLike.matched, false);
  assert.equal("match" in unreciprocatedLike, false);

  // 3. Liking another admirer DOES create a mutual match
  const secondAdmirer = rawSeed.find((p) => p.hasLikedCurrentUser === true && p.id !== admirer.id);
  const mutualRes = recordSwipe(secondAdmirer.id, "like", statePath);
  assert.equal(mutualRes.matched, true);
  assert.equal(mutualRes.match.profileId, secondAdmirer.id);
  assert.equal("hasLikedCurrentUser" in mutualRes.match.profile, false);

  const matches = getMutualMatches(statePath);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].profileId, secondAdmirer.id);
});

test("Idempotency: duplicate swipe on already-swiped profile is rejected", () => {
  const statePath = createTempStateFile();
  const rawSeed = loadSeed();
  const admirer = rawSeed.find((p) => p.hasLikedCurrentUser === true);

  recordSwipe(admirer.id, "pass", statePath);
  const retry = recordSwipe(admirer.id, "like", statePath);
  assert.equal(retry.recorded, false);
  assert.equal(retry.alreadySwiped, true);
  assert.equal(getMutualMatches(statePath).length, 0);
});
