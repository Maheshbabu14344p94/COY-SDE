# Coy SDE Intern Assignment — Part A: Product Analysis & Feature Proposals

## Context & Product Observations
Coy is built around **zero-leak, mutual-only crush discovery**: users authenticate via phone OTP, verify email/identity signals, select specific crushes from their social graph/contacts, invite friends via referral links, and manage limited crush slots (with paid slot expansion). The defining product promise is **asymmetric privacy**: an unreciprocated crush is never exposed, preventing social embarrassment and unsolicited inbox spam.

Based on walking through the onboarding, crush-addition, verification, invite-link, and slot-limit flows, below are two high-leverage core features that directly strengthen Coy's privacy guarantee, retention loop, and conversion without compromising trust.

---

## Feature 1: Mutual-Context Icebreakers & Ephemeral "Nudge" Prompts (Post-Match & Pre-Match Hints)

### What It Is
1. **Zero-Leak Anonymous Hint Cards (Pre-Match):** Instead of revealing *who* added you, Coy surfaces aggregated, k-anonymous signals only after a user receives $\ge 2$ incoming crushes (e.g., *"Someone from your college / mutual circle added you"* or shared interest tags), paired with an option to send an anonymous, templated multiple-choice prompt (*"Where do we know each other from?"*).
2. **Structured Post-Match Icebreakers:** The moment a mutual match occurs, both users receive a 24-hour expiring prompt tailored to their shared context (e.g., mutual city/campus or shared interest) so the match immediately converts into a real conversation rather than stalling in silence.

### Why It Is Required
* **Solves the Cold-Start & Anxiety Loop:** In a pure mutual-crush model, users add 1–3 people and then experience zero feedback until a match happens. Without safe, privacy-preserving reassurance that the network is active, D1/D7 retention drops sharply.
* **Protects Coy's Core Privacy Promise:** Unlike "See Who Liked You" paywalls on traditional dating apps—which would destroy Coy's zero-rejection guarantee—k-anonymous signals preserve plausible deniability while driving users to think carefully about their own crush list and share their invite link.
* **Increases Match-to-Chat Conversion:** Mutual crushes often carry high social stakes ("who texts first?"). Guided, low-friction icebreakers remove awkwardness immediately after the "It's a match!" moment.

---

## Feature 2: Time-Bounded "Crush Cooldown & Slot Recycling" with Cryptographic Abuse Protection

### What It Is
A structured **Slot Lifecycle & Anti-Enumeration System**:
1. **Scheduled Slot Expiration & Gentle Recycling:** Users can set a voluntary expiration window (e.g., 14 or 30 days) on an unreciprocated crush slot, or recycle a slot after a cooldown period (e.g., 7 days), freeing up limited slots naturally while keeping free-tier scarcity meaningful.
2. **Rate-Limited & Blinded Contact Matching:** Backend enforcement using salted cryptographic hashing for contact identifiers alongside per-account velocity limits on slot swaps and crush additions.

### Why It Is Required
* **Prevents Slot Deadlock & Churn:** When free users fill all their initial crush slots with unreciprocated picks and hit the extra-slots paywall immediately, those who aren't ready to pay hit a dead end and churn. Controlled cooldown recycling keeps non-paying users engaged long enough to invite friends and experience a match, while impatient power users still convert on the extra-slots screen.
* **Closes the "Dictionary Attack" Privacy Edge Case:** If a malicious user could endlessly add, remove, and re-add phone numbers or handles in a single slot to probe who has added them back, Coy's privacy guarantee would break. Enforcing server-side cooldowns, swap caps, and strict response normalization (`{ matched: boolean }` with zero metadata leakage about whether a target has an account or has liked the caller) eliminates enumeration attacks.
