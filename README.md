# Coy SDE Intern Assignment — End-to-End Solution

This repository contains both **Part A** (Product Experience Analysis & Two Core Feature Proposals) and **Part B** (Mobile-First Swipe-Based `Discover` Tab built with Next.js, TypeScript, Tailwind CSS, and JSON-backed persistent APIs).

---

## Part A: Product Observations & Feature Proposals

Full write-up is included in [`PART_A_FEATURE_PROPOSAL.md`](./PART_A_FEATURE_PROPOSAL.md).

### Summary of Proposed Core Features
1. **K-Anonymous Pre-Match Signals & Ephemeral Post-Match Icebreakers:** Preserves Coy's zero-leak privacy guarantee (no "See Who Liked You" exposure) by surfacing aggregated signals only when $\ge 2$ incoming crushes exist, paired with 24-hour context-aware prompts upon mutual match to eliminate "who texts first?" drop-off.
2. **Time-Bounded Crush Cooldown & Slot Recycling with Cryptographic Anti-Enumeration:** Allows non-paying users to recycle unreciprocated crush slots after a scheduled cooldown window while enforcing server-side swap rate limits and salted contact hashing so bad actors cannot brute-force probe who added them.

---

## Part B: "Discover" Tab Architecture & Features

### Tech Stack
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS (Mobile-first `max-w-md` viewport with bottom tab bar).
- **Backend:** Next.js Route Handlers (`GET /api/feed`, `POST /api/swipe`, `GET /api/matches`, `POST /api/reset`).
- **Persistence:** Atomic JSON storage (`data/state.json`) seeded from 32 rich profiles (`data/profiles.seed.json`).

### Privacy & Product Guarantees Implemented
- **Zero-Leak API Contract:** `hasLikedCurrentUser` exists strictly on the server inside `data/profiles.seed.json` and is stripped via `sanitizeProfile()` before any profile is returned by `GET /api/feed` or unreciprocated `POST /api/swipe` responses. Inspecting browser network traffic never reveals who liked the user unless a mutual match occurs.
- **Mutual-Only Matching:** A match is created **only** when `direction === "like"` AND `target.hasLikedCurrentUser === true`, triggering the **"It's a match!"** modal and persisting to `GET /api/matches`.
- **No Repeat Cards:** Every swipe (`like` or `pass`) is atomically persisted to `data/state.json` and excluded from `GET /api/feed` across page reloads.
- **Mobile + Desktop UX:** Smooth pointer-drag gesture cards with live `CRUSH` / `PASS` stamps on mobile/touch, plus tap buttons and `←` / `→` keyboard shortcuts on desktop, and a clear empty state with one-click demo reset.

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Run automated backend & privacy invariant tests
npm test

# 3. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser (or mobile device emulator).
