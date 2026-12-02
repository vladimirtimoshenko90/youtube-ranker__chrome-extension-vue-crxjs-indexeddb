# Tasks

## 1. Editable rating precision

- [x] 1.1 Update `Rating.vue` editable setter to snap to 0.1 and clamp to ≥ 1 (no `Math.ceil`); keep readonly pass-through — verify by code review that editable emits can be values like 4.4 and whole stars like 4, never integers-only via ceil
- [x] 1.2 Align `VideoReview` (and any nearby whole-star-only comments) to describe 1–5 with 0.1 steps — verify comments no longer claim whole stars only

## 2. Manual verification (watch-main)

- [x] 2.1 Refresh the existing unpacked extension load (do not reinstall), rate a video ~4.4 on watch-main, save, reload the page / reopen the widget — verify the saved rating remains fractional (~4.4) on readonly display
- [x] 2.2 On watch-main, save a whole-star rating (e.g. 4) and a skipped (“not relevant”) review on separate videos or sequential edits — verify whole star persists as 4 and skipped still has no numeric rating

## Workflow follow-up

- Plan commit example: `YRC-24: rating: allow 0.1-step video ratings (plan)`
- After apply + archive: `YRC-24: rating: persist tenth-precision star ratings`
