# Approval and release flow

Eden approves a change on the staging preview before it reaches the live site.

1. Push the change to `staging`. `.github/workflows/deploy-staging.yml` publishes it to https://khgs2411.github.io/eden_website_staging/.
2. Eden checks the preview and approves it.
3. Merge `staging` into `master` with `--no-ff` and push. `.github/workflows/deploy-pages.yml` deploys the live site.

A merge to `master` releases everything on `staging`, so merge only when all of it is approved.

## What goes where

- **Roadmap steps 3 to 7** ([roadmap](https://github.com/khgs2411/eden_website/issues/4)) are each approved on staging and reach the live site together in the last step. Until then `staging` is not merged into `master`.
- **Small fixes to the current site** go straight to `master`. Merge `master` into `staging` afterwards, so the preview has the fix too.

## The preview

- Its pages carry `noindex`, so search engines leave it out.
- It is served from the `gh-pages` branch of `khgs2411/eden_website_staging`, which each push to `staging` replaces. Nothing is edited there.
- It uses its own ClassKit product, `eden_website_staging`, so test data never reaches live data.
