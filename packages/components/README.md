# @se-faststore/components

> **No official support.** Maintained by VTEX's Solutions Engineering team for demos and proofs
> of concept; not a VTEX product and not covered by VTEX support. See the
> [repository README](https://github.com/VTEX-US-SE/faststore-component-library#readme).

Logic and accessibility for React components, **no styles**. Each component here exposes its
behavior (hooks, state management, ARIA) and leaves the visual rendering to
[`@se-faststore/ui`](../ui/README.md), which consumes it and applies styles + CMS schema.

## B2C vs. B2B entry points

Same split as `@se-faststore/ui`: `@se-faststore/components` (root) only re-exports B2C hooks;
B2B-only hooks (and their `@faststore/core` dependency) live behind
`@se-faststore/components/b2b`.

## Components

### B2C

- **`SeBanner`** — hooks and behavior for the banner section (mobile detection, layout style
  calculation, shared context, HTML sanitization, responsive image `srcSet`). See
  [`@se-faststore/ui`](../ui/README.md#components) for the rendered component.

- **`useAvailabilityBanner`** — `SeAvailabilityBanner`'s stock check: parses the comma-separated
  `skuIds` (`parseSkuList`), runs one `seSkuAvailability` cart simulation at the session's
  country/postal code, and returns `{ status, pending, showFallback }`: `showFallback` is true
  only when none of the SKUs is available (`noneAvailable`), and `pending` while the simulation
  hasn't answered (so the banner can hold its image). Fails open (`error`/`idle` keep the main
  image). Like `useAssemblySet`, only works once copied by
  [`se-components add SeAvailabilityBanner`](../cli/README.md#add). See
  [`@se-faststore/ui`](../ui/README.md#seavailabilitybanner).

- **`useAssemblySet`** — orchestrates `SeAssemblySet`: reads the parent SKU's assembly option
  via [`@se-faststore/resolvers`](../resolvers/README.md), tracks the shopper's selection against
  each group's min/max gate, and composes the set into the cart. **This is never imported
  directly in a real project** — its `gql()` calls only work when this hook's source is copied
  into the consuming project with its query/mutation text inlined, which
  [`se-components add SeAssemblySet`](../cli/README.md#add) does automatically. See
  [`@se-faststore/ui`](../ui/README.md#seassemblyset) for the rendered component.

- **`SeMegaMenu`** — hover state, mobile drawer navigation, hamburger-button wiring, and
  escape-to-close behavior for the mega menu. No GraphQL.

- **`SeBannerCarousel`** — carousel index/autoplay state and touch-swipe navigation. No GraphQL.

- **`SeCardsCarousel`**, **`SeGridContent`**, **`SeHeroSection`**, **`SeLearnMoreSection`**,
  **`SeImageTiles`** — presentational, no dedicated hooks beyond shared types.

- **`SeEditorialSplit`**, **`SeProductImageGrid`** — types only, plus the shared
  `filterItemsWithImage` helper (drops CMS rows that have no image yet). No GraphQL.

- **`SeVideoHero`** — `useSeVideoHeroPlayback`: muted autoplay that respects
  `prefers-reduced-motion`, plus the play/pause state behind the hero's pause button, for a `<video>` file or a Vimeo/YouTube
  embed. `parseSeVideoHeroSource`, `seVideoHeroEmbedUrl` and `seVideoHeroEmbedCommand` tell the
  link kinds apart and build the background-mode player URL and its pause/play messages. No GraphQL.

- **`SeProductReviews`** — `useSeProductReviews` / `summarizeSeProductReviews` /
  `selectSeProductReviews`: average and count, filter by rating, sort by date or rating. No
  GraphQL (reviews come in as a prop).

- **`SeProductListing`** — `useSeProductListingTitle` (category title from FastStore's page
  context via `usePage`/`isPLP`) and `SeProductListingGallery` (the native
  `ProductGallerySection`), from the `@se-faststore/components/product-listing` subpath only, not
  the barrels. Public `@faststore/core` exports only, but they must be the store's own instance,
  so the component ships by source copy (`// @se-components source-copy: core-runtime`). Recheck
  these exports on a core bump. No GraphQL of its own.

- **`SeFooter`** — types plus `getSeFooterColumnVariant`, `getSeFooterSocialIconName` and
  `isExternalUrl`. No GraphQL.

- **`useFormattedPrice`** — price formatting for `SeProductCardWithButton`. No GraphQL.

- **`SeHeader`** — types only (`SeHeaderTopbar`, `SeHeaderLogo`, `SeHeaderSearch`, ...). No GraphQL.

- **`SeValuePropCards`** — `useSeValuePropCardsFilter` / `filterSeValuePropCards`: language and
  customer-class filtering of the cards. No GraphQL.

See [`@se-faststore/ui`](../ui/README.md#components) for each component's rendered UI.

### B2B

- **`SeWelcomeBackMessage`** — `useB2bSession()`, a thin wrapper around FastStore's own
  (experimental) `useSession_unstable` that extracts just the B2B slice. See
  [`@se-faststore/ui`](../ui/README.md#components) for the rendered component.
- **`SeActionHubBulletinBoard`**, **`SeCategoryBanners`** — types only. No GraphQL.
- **`SeFooterB2B`** — types + `useNewsletterSubscription()`: email state and submit for FastStore's
  native `subscribeToNewsletter` mutation (via `useNewsletter_unstable`), surfacing both a rejected
  call and the hook's own `error` as `failed`.
- **`SeCustomProductCard`** — `SeProductSummary` (the subset of FastStore's product-summary
  fragment the card reads) + `useB2bProductCard()`: login state, product link, and min/max price
  formatted through `useFormattedPrice_unstable`.
- **`SeCustomShelfProduct`** — `useB2bShelfProducts()`, over FastStore's native `useProductsQuery`
  (imported from the `@faststore/core` root, typed through `shims/faststore-core.d.ts` — see the
  comment there for why the root needs a `paths` mapping when `/experimental` doesn't).
- **`SeCustomCrossSellingShelf`** — `useCrossSellingShelfOverride()`: FastStore's native
  `CrossSellingShelf` section with only its product card replaced, memoized.

None of the B2B hooks above call a custom GraphQL operation, so they all ship as plain npm imports.

- **`SeRequestToBuy`** — `useRequestToBuyForm()`: form values, `setField`, `submit` and a
  `status` (`idle` / `submitting` / `success` / `invalid` / `error`) for the
  `seSubmitOrganizationRequest` mutation (`@se-faststore/resolvers`' `organizationRequest`). Reads
  the outcome from the awaited lazy-query call rather than a `useEffect` on its `data` (the kit's
  approach, which never re-fired for a second identical result). **Calls its own GraphQL** — it
  reaches a project only through `se-components add SeRequestToBuy`'s source copy.

**Wave 2** (each **calls its own GraphQL**, so it reaches a project only through
`se-components add`'s source copy):

- **`SeRecentOrdersSpendOverview`** — `useB2bShopper()` (email + session money format),
  `useRecentOrders()`, `useSpendOverview()` (retries while the spend service is still computing),
  plus pure `orderBadge()`, `buildSpendChart()`, `formatCents()`. Per-shopper localStorage cache
  (3 h orders, 24 h spend), wrapped so disabled storage only means a refetch.
- **`SeDashboards`** — `useDashboardsSession()`, `useDashboardSummary()` (one query for the three
  cheap tiles), `useLowStockItems()`, `budgetRemainingPercent()`, `lowStockProductHref()`.
- **`SeAddressSelector`** — `useAddressSelector()`: addresses, current one, `select()` (writes
  FastStore's session through `sessionStore_unstable`), default-address bootstrap.
- **`SeProductGalleryB2B`** — exported from the **`@se-faststore/components/product-gallery-b2b`**
  subpath only (`core-runtime` source copy, like `product-listing`): `productGalleryWithCard()`,
  `useB2bListingCard()`, `useSkuMatrix()`.
- **`SeCheckStockAndPricing`** — `useCheckStockAndPricing()` (rows, `addSkus`, `importCsv` /
  `confirmImport`, totals, `addAllToCart`), `useStockSkuSearch()`, and the dependency-free
  `parseStockCsv()`. Imports look up a few Ref IDs at a time and simulate every new SKU in one
  request — the kit chained one search and one simulation per row through effects.
- **`SePurchaseLists`** — `usePurchaseLists()` (lists + every action, applying the list the
  server returns), `usePurchaseListLines()` (product data per SKU via FastStore's `product`
  query, totals, add to cart), `usePurchaseListSearch()`.
- **`SeAddToPurchaseList`** — `useAddToPurchaseList(products)` (lists loaded on demand by
  `load()` — not on mount, since the button sits on every PDP — plus `addTo(documentId)` and
  `createWith(name, visibility)`), `usePdpPurchaseListProducts(quantity)` (the PDP's selected SKU),
  and the pure `purchaseListItemsFrom()` (whole positive quantities, repeated SKUs summed — what
  the resolvers accept).

**Authoring note — FastStore's lazy `execute` is a new function on every render.**
`useLazyQuery_unstable` (unlike Storybook's mock of it) builds `execute` inline, so listing it in
a `useEffect`'s dependencies re-runs the effect after every state update it causes: an endless
request loop in a real store that no story shows. Every wave-2 hook reads it through a `useLatest`
ref instead — keep doing that.
