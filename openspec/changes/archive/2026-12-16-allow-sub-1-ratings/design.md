# Design

## Context

See proposal.md — Why. Editable ratings flow through shared `Rating.vue` (wraps `vue3-star-ratings`) into `RatingModal` → service-worker `RATE_VIDEO` → IndexedDB `VideoReview.rating: number`. YRC-24 already snaps editable emits to tenths and clamps to `Math.max(1, …)` / `Math.min(5, …)`. The library can emit sub-1 values from a left-edge first-star click; the clamp is what forces them to `1`. Storage already accepts floats; no schema change is required.

## Goals / Non-Goals

**Goals:**
- Persist and redisplay intentional sub-1 tenths (0.1–0.9) from the existing star control.
- Keep validation at the shared UI boundary; leave SW/storage contracts unchanged.

**Non-Goals:**
- Treating bare `0` as a valid intentional rating (empty still uses `null`; getter maps `null` → `0` for the widget only).
- Numeric text readout, widget replacement, or SW-side range validation.
- IndexedDB schema/version bump.

## Decisions

1. **Lower editable min clamp from 1 to 0.1**  
   In `Rating.vue`, change editable set to `Math.min(5, Math.max(0.1, Math.round(value * 10) / 10))` so left-edge first-star clicks can save values such as `0.3`. Keep tenth snap and max 5.  
   **Alternatives considered:** Min `0` — rejected (collides with empty display mapping `null` → `0` and with truthy `v-if="review.rating"`). Remove min clamp entirely — rejected (could persist `0` or noisy sub-tenth floats from the widget). SW-side validation — deferred; keep boundary at UI unless dirty values show up later.

2. **No IndexedDB migration**  
   `rating` remains a number; existing ≥1 ratings need no conversion. Update the `VideoReview` comment from `1–5` to `0.1–5` in 0.1 steps.  
   **Alternatives considered:** Schema version / typed decimal — rejected (no shape change).

3. **Display presence checks**  
   Overview `VideoReviewRow` uses `v-if="review.rating"`. Values like `0.3` are truthy, so they already show. Do not introduce bare `0` as saved ratings; if any presence check would treat low values incorrectly, prefer `review.rating != null` only if a real bug appears — do not churn display code preemptively for `0`.  
   **Alternatives considered:** Broad audit/replace every truthy rating check — rejected as unnecessary if `0` stays invalid.

4. **Do not add new SW / client APIs**  
   Continue spreading `RatingData` through the existing `rateVideo` path.  
   **Alternatives considered:** New validate action — rejected (out of scope).

## Risks / Trade-offs

- [Accidental near-left clicks save very low scores] → Mitigation: still clamp to ≥ `0.1` and snap to tenths; accept as intentional range expansion for YRC-43.
- [Someone later allows `0`] → Mitigation: document empty=`null` vs min intentional=`0.1` in specs; truthy display checks would need fixing then.
- [No automated UI click test for star position] → Mitigation: behavior is a one-line clamp change; keep existing automated suite green; no new scrape/inject fixture (not a scrape/inject bug).

## Migration Plan

- Refresh the existing unpacked extension load after apply (do not reinstall).
- Existing ratings ≥ 1 need no conversion.
- Rollback: restore `Math.max(1, …)` clamp; any already-saved sub-1 values would still display on the readonly path.
