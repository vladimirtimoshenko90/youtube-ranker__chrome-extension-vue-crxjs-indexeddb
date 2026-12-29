# Tasks

## 1. Export summary and compatibility

- [x] 1.1 Add `_summary.authorCount` and `_summary.videoCount` from the export arrays and verify populated and empty exports.
- [x] 1.2 Verify import ignores missing or inaccurate `_summary` values and continues accepting older files without the field.

## 2. Contract and test coverage

- [x] 2.1 Specify the human-only summary and import/version compatibility behavior in the `data-portability` delta.
- [x] 2.2 Include infrastructure tests in Vitest discovery and verify `npm test` and `npm run build` pass.
