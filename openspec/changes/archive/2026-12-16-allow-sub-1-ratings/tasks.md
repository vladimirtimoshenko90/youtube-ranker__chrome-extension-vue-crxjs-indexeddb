# Tasks

## 1. Allow sub-1 editable ratings

- [x] 1.1 In `Rating.vue`, lower the editable min clamp from `1` to `0.1` (keep tenth snap and max `5`) and verify the setter expression is `Math.min(5, Math.max(0.1, Math.round(value * 10) / 10))`
- [x] 1.2 Update the `VideoReview` rating comment to `0.1–5` in 0.1 steps and verify it no longer claims a floor of `1`
- [x] 1.3 Run `npm test` and verify the suite stays green
