# @vtex-us-se/components

## 0.14.0

### Minor Changes

- 95db916: SeAvailabilityBanner: fix the production build of stores that copy it (`TS2802`: FastStore type-checks with an ES5 target, where `[...new Set()]` doesn't compile; also fixed in `useCheckStockAndPricing`), and hold the banner image back until the cart simulation answers, so the main image no longer flashes before the fallback. `useAvailabilityBanner` now also returns `pending`.

## 0.13.0

### Minor Changes

- e10b187: Add `SeAvailabilityBanner` (B2C): an `SeBanner` that shows a fallback image when none of a comma-separated list of SKUs is available, checked with one VTEX cart simulation through the `skuAvailability` operation. New `SE_AVAILABILITY_BANNER_QUERY` (resolvers), `useAvailabilityBanner` / `parseSkuList` / `noneAvailable` (components). Install with `se-components add SeAvailabilityBanner` and `se-components add-resolver skuAvailability`.

### Patch Changes

- Updated dependencies [e10b187]
  - @se-faststore/resolvers@0.7.0

## 0.12.1

### Patch Changes

- 7452803: Add `keywords` and `bugs` to package.json, so the packages are easier to find on npm and their pages link to the issue tracker. No code changes.
- Updated dependencies [7452803]
  - @se-faststore/resolvers@0.6.1

## 0.12.0

### Minor Changes

- d6151ca: Move from GitHub Packages (`@vtex-us-se/*`, token required) to the public npm registry as
  `@se-faststore/*`. Installing no longer needs a GitHub token or an `.npmrc`. Breaking for
  existing projects: package names change, and the CLI now resolves and generates
  `@se-faststore/*` imports. See "Migrating a project from `@vtex-us-se`" in `IMPLEMENTATION.md`.
  Now licensed under MIT (copyright VTEX). No official support: see the README disclaimer.

### Patch Changes

- Updated dependencies [d6151ca]
  - @se-faststore/resolvers@0.6.0

## 0.11.0

### Minor Changes

- 6917f6d: `SeVideoHero` takes Vimeo and YouTube links in `video.src` and `video.mobileSrc`, played in the provider's muted background player, sized to cover the frame and paused through its player API. `@vtex-us-se/components` adds `parseSeVideoHeroSource`, `seVideoHeroEmbedUrl` and `seVideoHeroEmbedCommand`; `useSeVideoHeroPlayback` now takes `mobileSrc` and returns the active source and embed state.

## 0.10.0

### Minor Changes

- 1b14fc3: Add `SeVideoHero`: a full-bleed background video hero (muted autoplay and loop, pause button, poster under reduced motion, optional mobile video) with the caption bar of a hero. `@vtex-us-se/components` adds its `useSeVideoHeroPlayback` hook and types.

## 0.9.0

### Minor Changes

- e7d792f: Add the Buyer Portal kit's "Add to a purchase list" (left out of wave 2).

  - **resolvers**: `purchaseLists` exports the picker's own list query and add-items / create
    mutations (`SeAddToPurchaseListLists`, `SeAddToPurchaseListAddItems`,
    `SeAddToPurchaseListCreate`), named apart from `SePurchaseLists`' so a store with both
    components never defines one operation twice. No schema change.
  - **components**: `useAddToPurchaseList(products)`, `usePdpPurchaseListProducts(quantity)` and
    `purchaseListItemsFrom()`.
  - **ui**: `SeAddToPurchaseList` PDP section (selected SKU → one of the buyer's lists, or a new
    one, in a drawer) and its reusable `SeAddToPurchaseListButton`. `SeCheckStockAndPricing` gains
    an "Add all to a purchase list" button (new `addToListLabel` / `purchaseListsUrl` props), so it
    now also needs `add-resolver purchaseLists`.
  - **cli**: `add` copies a sibling component that a copied component imports by relative path
    (`../<Name>/…`) into `<source-dir>/../<Name>/`, without registering it as a section — how
    `SeCheckStockAndPricing` gets `SeAddToPurchaseList`'s picker with a single shared copy of its
    operations.

### Patch Changes

- Updated dependencies [e7d792f]
  - @vtex-us-se/resolvers@0.5.0

## 0.8.0

### Minor Changes

- 8d2885f: Add the rest of `faststore-b2b-buyer-portal-kit` (wave 2): `SeRecentOrdersSpendOverview`,
  `SeDashboards`, `SeAddressSelector`, `SeProductGalleryB2B`, `SeCheckStockAndPricing` and
  `SePurchaseLists`. With these, all 13 kit components are in the library. All six need source copy
  (`se-components add`) plus their `add-resolver` operations.

  - **resolvers**: six `b2b` operations — `recentOrdersSpendOverview`, `dashboards`,
    `shopperAddresses`, `b2bProductFields` (a `vtex` `StoreProduct` extension delivered through the
    `ClientManyProducts` fragment), `skuAvailability` (standard cart simulation by default) and
    `purchaseLists`. Fields are `se`-prefixed; shopper calls forward only the VTEX ID/session
    cookies; failures resolve to `null`/`[]` instead of GraphQL errors. **Security fix vs. the
    kit:** purchase-list mutations now authorize every call against the buyer's own session (the
    kit let any signed-in buyer edit any list by id) and validate values used in Master Data
    `_where` clauses.
  - **components**: hooks for the six components, plus the
    `@vtex-us-se/components/product-gallery-b2b` subpath (`core-runtime` source copy, outside the
    barrels). Lazy-query `execute` is read through refs: FastStore's real one changes every render
    and caused request loops as an effect dependency.
  - **ui**: the six components and their CMS schemas. No `swiper`, `papaparse`, `react-hot-toast`
    or `@faststore/ui` overlays: CSS scroll-snap, a built-in CSV parser and self-contained dialogs.
    `SeProductGalleryB2B` is source-copy only, like `SeProductListing`.
  - **cli**: `add-resolver` writes FastStore query fragments declared in an operation's
    `meta.json` (`"fragments"`) to `src/fragments/`, never overwriting an existing one (it prints
    the selections to merge instead); accepts operations with no client query; calls config-less
    factories with `{}`; drops the `typeExtensionKeys` hint for map operations whose `meta.json`
    already sets a `namespace`. New `--fragments-dir` option.

### Patch Changes

- Updated dependencies [8d2885f]
  - @vtex-us-se/resolvers@0.4.0

## 0.7.0

### Minor Changes

- b5a3c87: Add `SeRequestToBuy` (B2B, from `faststore-b2b-buyer-portal-kit`) — the first B2B component with
  its own GraphQL operation — and fix three `add-resolver` bugs found wiring it next to
  `SeAssemblySet`.

  - **resolvers**: new `b2b` entry point with the `organizationRequest` operation
    (`Mutation.seSubmitOrganizationRequest`, `createOrganizationRequestResolver`) — stores
    "request buyer access" submissions as Master Data v2 documents, validating and length-capping
    every field first since the mutation is public.
  - **components**: `useRequestToBuyForm()`.
  - **ui**: `SeRequestToBuy` (add it with `se-components add` + `add-resolver organizationRequest`).
  - **cli** (breaking: default namespace):
    - `add-resolver` no longer defaults `--namespace` to `b2c` (a folder FastStore never loads):
      it uses the operation's `meta.json` `namespace`, else `thirdParty`, and warns on anything
      other than `vtex`/`thirdParty`.
    - `resolvers/index.ts` aggregators now merge resolver maps per GraphQL type. The previous
      `{ ...a, ...b }` spread silently dropped fields whenever two operations extend the same type
      (e.g. both `Mutation`); an existing spread-shaped file is rewritten on the next
      `add-resolver`.
    - `add-resolver` skips its `src/utils/` client wrapper when `src/` already defines the
      operation (e.g. a component copied by `add`), and `add` warns about such duplicates —
      FastStore's codegen fails the whole build once two copies of one operation differ.

### Patch Changes

- Updated dependencies [b5a3c87]
  - @vtex-us-se/resolvers@0.3.0

## 0.6.0

### Minor Changes

- 7445aff: Add `SeEditorialSplit`, `SeProductImageGrid`, `SeProductListing` (wraps FastStore's native product gallery), `SeProductReviews` (presentation only, reviews passed as a prop) and `SeFooter`. `SeImageTiles` gains `captionPosition: "below"` (per-tile `title` and `linkLabel`), `columns`, `aspectRatio` and `maxWidth`, with unchanged defaults. `SeGridContent` gains `columns` and `variant: "caption-below"`, and now reads only standard FastStore theme tokens instead of private ones with blue fallbacks. `@vtex-us-se/components` pins `sanitize-html` to `>=2.13.0 <2.17.2`, since 2.17.6+ pulls the ESM-only `htmlparser2` 12 and breaks `next build`.

  `se-components add` now also source-copies components whose logic carries `// @se-components source-copy: core-runtime` (first: `SeProductListing`). Such components need the store's own `@faststore/core` instance (page context, native sections), which code inside `node_modules` never gets. `SeFooter` incentives use the native `firstLineText` field.

## 0.5.0

### Minor Changes

- b4172e5: Add wave 1 of the Buyer Portal kit (`faststore-b2b-buyer-portal-kit`) to the `b2b` entry point —
  every component in it that needs no custom GraphQL operation, so all are plain npm imports:

  - **`SeActionHubBulletinBoard`** — signed-in quick actions + announcements board.
  - **`SeCategoryBanners`** — up to three promo banners (row on desktop, swipeable strip on mobile).
  - **`SeFooterB2B`** — link columns (accordion on mobile), native newsletter signup, social icons,
    bottom bar. `components` adds `useNewsletterSubscription()`.
  - **`SeCustomProductCard`** — login-gated product card (price/price range when signed in, "Login
    for price" otherwise). `components` adds `useB2bProductCard()` and `SeProductSummary`.
  - **`SeCustomShelfProduct`** — product shelf over FastStore's native `useProductsQuery`
    (`components`: `useB2bShelfProducts()`).
  - **`SeCustomCrossSellingShelf`** — PDP cross-selling shelf: native `CrossSellingShelf` section with
    its card overridden (`components`: `useCrossSellingShelfOverride()`).

  The kit's `swiper` carousels and JS screen-size hooks are replaced by CSS; prices follow the
  session currency instead of a hardcoded `en-US`/`USD`; the login URL is a prop instead of a
  `discovery.config` import.

## 0.4.0

### Minor Changes

- 0ec937c: Add 2 more B2C presentational components, neither needing its own GraphQL operation.

  - **`SeHeader`** — static site header (topbar, logo, search form, account area), ported from
    `faststore-usb2b5c`. All hardcoded client content removed; every block is optional props/CMS.
    The search is a real `<form role="search">` with `onSearch` or `search.action`.
  - **`SeValuePropCards`** — value-proposition cards, ported from `faststore-usb2b6`. Swiper
    replaced with a native CSS grid. The source's optional per-card cluster filter used a custom
    `getCustomerClusters` query; it is now a `customerClass` prop (and `locale`), so no GraphQL ships.

  Evaluated but **not ported** (each needs its own GraphQL, so they go through the CLAUDE.md
  resolver process): `SkuAccordion` (B2B order guides + cart), `ClusterMenu`
  (`getCustomerClusters`), `DoctorsHeader` (custom `doctors` query), `ProductSpecifications`
  (needs a `ServerProduct` fragment extension for `specificationGroups`).

## 0.3.0

### Minor Changes

- f31cfc9: Add 8 B2C presentational components, none needing their own GraphQL operation, so they install
  via a plain `import` from `@vtex-us-se/ui` (or `se-components add`) with no copy-paste step.

  - **`SeMegaMenu`** — desktop hover mega menu + mobile drawer navigation, up to 3 levels of
    categories. Ported from `fs-mega-menu`.
  - **`SeBannerCarousel`** — auto-playing banner carousel with arrows, dots, and touch swipe.
    Ported from `faststore-usb2b9`; navigation/autoplay/swipe reimplemented natively instead of
    adding a `swiper` dependency.
  - **`SeCardsCarousel`** — row of promo cards. Ported from `faststore-demoanalyst`, faithfully —
    the original has no actual scroll/drag carousel behavior, just a centered flex row for fewer
    than 3 cards.
  - **`SeGridContent`**, **`SeHeroSection`**, **`SeLearnMoreSection`** — presentational content
    sections ported from `faststore-usb2b5c`, with hardcoded client content replaced by CMS props
    and `--fs-*` design tokens.
  - **`SeImageTiles`** — grid of 2–4 image tiles. Ported from `faststore-hughtestenv`, merging what
    were two near-identical components (`imagetiles`/`imagetiles3`) differing only in tile count.
  - **`SeProductCardWithButton`** — product card with image, price, and CTA button. Ported from
    `demo-poc-grill-house`, rebuilt self-contained since the original wrapped a
    `DefaultProductCard` that doesn't exist in this library.

  Not ported: `SeGlobalTracker` (from `faststore-primegoods`/`faststore-att`/`faststore-demodollartree`,
  byte-identical across all three) needs custom GraphQL mutations (`startSession`,
  `sendProductViewEvent`) against a proprietary backend — deferred to the full
  [`CLAUDE.md`](../CLAUDE.md) resolver process, same as the other complex components already
  queued (`RecommendationShelf`, `Subscription`, `BeautyConsultant`/`V2`, `StoreLocator`).

## 0.2.1

### Patch Changes

- 0b105a3: Fix every integration bug found wiring `SeAssemblySet` into two real FastStore v4 projects
  (v4.7.0, `vtex-sites/starter.store`), and resolve the underlying architectural problem those
  bugs kept surfacing: a component whose logic calls a custom GraphQL operation cannot work as a
  plain npm import, no matter how the CLI scaffolds around it, because FastStore's GraphQL
  codegen can only see a `gql(...)` call whose argument is literal text physically inside the
  consuming project's own `src/` — never an imported constant, and never code living in
  `node_modules`.

  **The fix for that (new `@vtex-us-se/cli` capability):** `se-components add <ComponentName>`
  now detects, per component, whether its logic (in `@vtex-us-se/components`) touches
  `@vtex-us-se/resolvers`. If it does, `add` copies the component's **full source** — both its
  `@vtex-us-se/ui` files and the matching folder in `@vtex-us-se/components`, flattened into one
  directory under `src/components/sections/<Name>/` — instead of just its schema, rewriting
  cross-package imports as it goes: `@vtex-us-se/components(/segment)` becomes a relative import
  to the copied local barrel, and any `@vtex-us-se/resolvers/<subpath>` import that resolves to a
  **string** (a query/mutation constant) gets inlined as a literal template string wherever it's
  passed to `gql(...)`, with the import itself dropped. This is why `@vtex-us-se/ui` and
  `@vtex-us-se/components` now ship their raw `src/` (not just `dist/`) — the CLI needs readable
  source to copy. Components with no GraphQL dependency (`SeBanner`) are unaffected — still a
  plain npm import.

  Other bugs, all found in the same integration pass:

  - **`assemblySet.graphql`**: a `"""..."""` description sat directly above
    `extend type StoreProduct { ... }` — graphql-js rejects descriptions on type extensions
    (`Syntax Error: Unexpected description, only GraphQL definitions support descriptions`),
    breaking every consumer's GraphQL server boot. Moved onto the field. Added
    `packages/resolvers/scripts/validate-graphql.mjs` (now this package's `test` script) so this
    class of bug fails in CI going forward.
  - **`@vtex-us-se/ui`**: `@faststore/ui`/`@faststore/components` were regular `dependencies`
    pinned to `^3.99.4`, conflicting with `@faststore/core`'s `4.7.0` in any current FastStore v4
    project (two copies installed, Sass compiled across the mismatch —
    `Undefined mixin. @include focus-ring;`). Moved both to `peerDependencies` (`>=3.99.4 <5`).
  - **`add-resolver`**: used the consuming project's own `--namespace` (its target folder) as the
    package's actual npm export subpath too — broke exactly the way our own earlier guide's
    `--namespace thirdParty` example did, since `@vtex-us-se/resolvers` only ever exports `/b2c`.
    The subpath is now derived from where the operation actually lives under the installed
    package's `dist/`, independent of `--namespace`.
  - **`add-resolver`**, full fix for map-shaped operations: `meta.json` can now declare
    `typeExtensionKeys` (fields that extend an existing FastStore type, e.g. `StoreProduct`) —
    when present, the resolver is automatically **split** across FastStore's two fixed namespaces
    (`src/graphql/vtex/resolvers/`, `src/graphql/thirdParty/resolvers/`), and both namespaces'
    `resolvers/index.ts` aggregators are created or **safely merged into** (not just created once
    and left to rot): a fresh single re-export gets promoted to a spread-merge object on the
    second operation, and a third operation appends to that. Previously this file was left
    entirely hand-written, which is exactly where a reported bug (`index.ts` containing the
    literal word `resolvers`) came from.
  - **`add`**: `src/components/index.tsx`'s registration now gets a real merge attempt (not just
    a "not touched, here's a snippet" message) when its existing default export is a plain
    `{ A, B, C }` object of bare names — the common case (including `@faststore/core`'s own
    starter stub, `export default {}`). Anything more elaborate is still left untouched with
    instructions, rather than risk corrupting it.
  - **`add-resolver`**'s client query wrapper (`src/utils/<file>.ts`) now embeds the operation's
    query/mutation text **literally** instead of importing the constant from
    `@vtex-us-se/resolvers` — the same codegen-visibility fix as the component copy-paste mode,
    for anyone writing their own component directly against a resolvers operation.
  - **`add-resolver`**'s generated resolver snippet now surfaces every `configParams` entry
    declared in an operation's `meta.json`, not just the hardcoded `storeId`/`environment` pair —
    `checkoutBaseUrl` now appears as a commented suggestion instead of being silently dropped, and
    `createAssemblySetResolver` itself warns at runtime when it's omitted (its default calls the
    VTEX platform host directly, which is often wrong for a project proxying `/api/checkout/*`
    through its own domain).

  New: `IMPLEMENTATION.md` (step-by-step setup, a troubleshooting table with the exact error
  messages this pass found, and a verification checklist) and `packages/resolvers/README.md`
  (didn't exist before). `packages/cli/README.md`, `packages/ui/README.md`, and
  `packages/components/README.md` updated to match current behavior and to document
  `SeAssemblySet`.

  Verified end-to-end against a symlinked local build simulating a real consuming project:
  `add SeAssemblySet` copies working, standalone source with both operations correctly inlined
  (confirmed with a syntax/type probe and a grep for leftover `@vtex-us-se/*` references — none);
  `add-resolver assemblySet` produces the correct `vtex`/`thirdParty` split; the aggregator merge
  logic (both `resolvers/index.ts` and `components/index.tsx`) was exercised directly for the
  single→spread and spread→spread-with-a-third-entry cases. Not yet re-verified against a live
  VTEX account's real Checkout/Catalog APIs — see the verification checklist in
  `IMPLEMENTATION.md`.

- Updated dependencies [0b105a3]
  - @vtex-us-se/resolvers@0.2.1

## 0.2.0

### Minor Changes

- d0d2d19: Add `SeAssemblySet`, a customisable set builder, and generalize the resolvers mechanism to
  support field-level (not just root Query/Mutation) GraphQL extensions.

  - New package **`@vtex-us-se/resolvers`** (recreated on `main` — the earlier B2B-only version of
    this package stayed on `feat/b2b-request-to-buy-resolvers` pending that PR): server-only,
    no React, ships real importable GraphQL resolver functions, typeDef strings, and client query
    strings, organized by GraphQL **operation** rather than by component. First operation:
    `assemblySet`, ported from `poc-arbonne-clone`'s `AssemblySet` (chosen over the two other
    candidates surfaced in the component inventory, `fs-assembly-options` and
    `faststore-sleepnumber`'s `AssemblyOptions`, both untyped ports of the old VTEX IO widget with
    no atomic cart composition).
  - The resolver, `createAssemblySetResolver(config)`, returns a **map** spanning `StoreProduct`
    (a field-level `assemblyOptions` resolver, not a root Query/Mutation field), `Mutation`
    (`seAddComposedSet`, which composes the whole set into Checkout atomically so a half-finished
    sequence never leaves orphan parent lines), and `SeAssemblyItem` (hydrates each child SKU via
    the VTEX platform's own `ctx.loaders.skuLoader`). This is new shape the CLI didn't support
    before: `add-resolver.ts`'s `OperationMeta` gains an optional `resolverShape: "field" | "map"`
    (default `"field"`, so `submitOrganizationRequest` on the B2B branch is unaffected once merged)
    — `"map"` writes `export default factory(...)` unwrapped instead of assuming the factory
    returns one Query/Mutation field.
  - New component: `SeAssemblySet` (`@vtex-us-se/ui`), split the same way as every other component
    in this library — orchestration (`useAssemblySet`, in `@vtex-us-se/components`) consumes the
    query/mutation strings from `@vtex-us-se/resolvers` directly. Takes a `skuId` prop rather than
    reading a router query param (the original reads `?set=`), so page composition stays the
    consuming project's own decision.
  - `packages/components/src/global.d.ts` now also covers `useQuery_unstable`, `useCart_unstable`,
    and broadens `useSession_unstable`'s return shape (`channel`/`locale`) — same rationale as the
    existing `useLazyQuery_unstable`/`gql` shims.
  - Storybook: added `.storybook/mocks/faststore-core-*.ts` (same rationale as the B2B branch —
    the real `@faststore/core/experimental`/`api` modules crash Vite's dependency scan) with fixture
    data for `SeAssemblySet`'s story, and the `/b2c` subpath aliases for
    `@vtex-us-se/{ui,components,resolvers}`.

### Patch Changes

- Updated dependencies [d0d2d19]
  - @vtex-us-se/resolvers@0.2.0

## 0.1.0

### Minor Changes

- db17e86: Segment the library into B2C and B2B, and add the first B2B component.

  - `src/` in both `@vtex-us-se/ui` and `@vtex-us-se/components` now splits into `b2c/`/`b2b/`
    folders, each with its own package entry point (`.` stays B2C-only for backward
    compatibility; `/b2b` is new) — so a B2C-only project never pulls in B2B-only dependencies
    (`@faststore/core` in particular) just by importing the package root.
  - New component: `SeWelcomeBackMessage` (`@vtex-us-se/ui/b2b`, `useB2bSession` from
    `@vtex-us-se/components/b2b`), ported from
    [`faststore-b2b-buyer-portal-kit`](https://github.com/VTEX-US-SE/faststore-b2b-buyer-portal-kit)
    — the simplest, GraphQL-free component in that kit, as a pilot for the segmentation. No
    Storybook story: it renders nothing outside a real B2B session, and `@faststore/core` can't
    be cleanly bundled by Vite/Storybook outside an actual Next.js/FastStore build.
  - `@faststore/core` is a new **optional** peer dependency of `@vtex-us-se/components` (only
    needed if you import from `/b2b`).
  - CLI (`se-components add`): now searches one segment folder deep under `dist/` for a
    component's schema, instead of assuming a flat `dist/<ComponentName>/` layout — needed since
    `SeBanner`'s schema moved to `dist/b2c/SeBanner/` as part of this segmentation.

## 0.0.2

### Patch Changes

- f50b530: Fix pixelated `SeBanner` images in production: the component always requested a single
  360px-wide image from `imageLoader` regardless of how large it was actually rendered (up to
  90vw/50vw of the viewport, with no `srcset`), so larger viewports upscaled a low-resolution
  image.

  `SeBanner` now generates a real `srcset` (default widths: 360/768/1200/1920, overridable via
  the new optional `imageWidths` prop) by calling `imageLoader` once per width, applied to both
  image render paths (the full-bleed background-style image and the side-by-side layout image).
  `width`/`height` scale with the largest requested width while keeping the original aspect
  ratio, only to reserve layout space — actual sizing still comes from CSS.

  No change for consumers that don't pass `imageLoader` — behavior (a single unresized `src`, no
  `srcset`) is unchanged, and `ImageLoaderParams`/`SeBannerProps`'s existing fields are untouched.

## 0.0.1

### Patch Changes

- 2fbdd82: Fix a packaging bug that broke `require()`/`import` of the compiled package in any
  Node.js or Next.js (SSR) consumer, reproducible with `node -e "require('@vtex-us-se/ui')"`.

  The shared `tsconfig.base.json` compiled to ESM syntax (`export { X } from './x'`, no file
  extension) while `package.json` didn't declare `"type": "module"`. Node then autodetected the
  compiled `.js` files as ES modules by their syntax, but ESM resolution requires explicit
  extensions on relative imports — which the emitted code didn't have — causing
  `ERR_MODULE_NOT_FOUND`. Compiling to CommonJS instead (`module: "commonjs"`,
  `moduleResolution: "node"`) sidesteps the issue entirely, matching how the rest of the
  FastStore/VTEX ecosystem consumes these packages (CJS/webpack, not pure ESM).
