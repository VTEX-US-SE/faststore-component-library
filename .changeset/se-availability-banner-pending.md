---
"@se-faststore/components": minor
"@se-faststore/ui": patch
---

SeAvailabilityBanner: fix the production build of stores that copy it (`TS2802`: FastStore type-checks with an ES5 target, where `[...new Set()]` doesn't compile; also fixed in `useCheckStockAndPricing`), and hold the banner image back until the cart simulation answers, so the main image no longer flashes before the fallback. `useAvailabilityBanner` now also returns `pending`.
