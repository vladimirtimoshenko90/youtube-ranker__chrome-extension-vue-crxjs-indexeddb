# Design

## Context

See proposal.md — Why. Editable ratings flow through shared `Rating.vue` (wraps `vue3-star-ratings`) into `RatingModal` → service-worker `RATE_VIDEO` → IndexedDB `VideoReview.rating: number`. The library already rounds click position to one decimal; `Rating.vue` currently applies `Math.ceil` on editable updates, which forces whole stars. Readonly path already passes values through, so partial fills and author averages already work with floats. No storage shape change is required.

## Goals / Non-Goals

**Goals:**
- Persist and redisplay tenth-precision ratings from the existing star control.
- Keep the change localized to the shared rating input path (infrastructure).

**Non-Goals:**
- Adding a numeric text label beside stars.
- Changing injection surfaces, SW message contracts, or IndexedDB schema/version.
- Replacing `vue3-star-ratings` or introducing a different rating widget.

## Decisions

1. **Trust library 0.1 rounding; remove integer ceil**  
   In `Rating.vue`, stop `Math.ceil` on editable `update:modelValue`. Optionally re-snap with `Math.round(value * 10) / 10` for defense in depth; prefer matching the library’s existing one-decimal contract rather than inventing a different step.  
   **Alternatives considered:** Half-star snap (`* 2 / 2`) — rejected (user requires 4.4 / 4.6 / 4.9). Custom slider/input — rejected (out of scope; existing widget already emits tenths).

2. **No IndexedDB migration**  
   `rating` is already a JS number; floats store as-is. Update comments (e.g. `VideoReview`) that still say “1–5 stars” in a whole-star sense so they acknowledge tenths.  
   **Alternatives considered:** Schema version bump / typed decimal field — rejected (no shape change; unnecessary wipe/migration risk).

3. **Do not add new SW / client APIs**  
   Continue spreading `RatingData` through the existing `rateVideo` path.  
   **Alternatives considered:** Explicit validate-and-clamp in the SW — deferred; keep validation at the UI boundary unless a later bug shows dirty values arriving.

4. **Min-bound handling**  
   Keep product range as 1–5 for intentional ratings. Do not expand scope to redesign empty vs 0 semantics in this change; if a near-left click can emit `< 1`, clamp editable emits to a minimum of `1` when non-null, or rely on user retry — prefer a simple `Math.max(1, snapped)` on editable set so stored rated (non-skipped) values stay in range.  
   **Alternatives considered:** Allow 0.1–0.9 as valid ratings — rejected (entity/docs treat scale as 1–5).

## Risks / Trade-offs

- [Click aim for exact tenths] → Mitigation: modal already uses larger stars (`star-size` 28); accept imprecision without adding a numeric readout in this change.
- [Float equality surprises] → Mitigation: library already rounds to 1 decimal; keep that snap at the UI boundary so stored values stay clean tenths.
- [Accidental sub-1 clicks] → Mitigation: clamp editable non-null ratings to ≥ 1 as noted above.

## Migration Plan

- Refresh the existing unpacked extension load after apply (do not reinstall).
- Existing integer ratings need no conversion.
- Rollback: restore `Math.ceil` behavior; previously saved fractional values would still display correctly on readonly path.
