---
'@se-faststore/resolvers': minor
'@se-faststore/components': minor
'@se-faststore/ui': minor
---

Add `SeAvailabilityBanner` (B2C): an `SeBanner` that shows a fallback image when none of a comma-separated list of SKUs is available, checked with one VTEX cart simulation through the `skuAvailability` operation. New `SE_AVAILABILITY_BANNER_QUERY` (resolvers), `useAvailabilityBanner` / `parseSkuList` / `noneAvailable` (components). Install with `se-components add SeAvailabilityBanner` and `se-components add-resolver skuAvailability`.
