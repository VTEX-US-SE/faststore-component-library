# faststore-component-library

Internal library of reusable **FastStore v4** components for VTEX's Solutions Engineering
team (`@se-faststore`), published publicly on [npm](https://www.npmjs.com/org/se-faststore).

> **No official support.** This library is maintained by VTEX's Solutions Engineering team for
> demos and proofs of concept. It is not a VTEX product, is not covered by VTEX support or any
> SLA, and can change or break between versions without notice. Use it at your own risk.

Licensed under the [MIT License](LICENSE), copyright VTEX.

> Rocketlane 1442908 — "SE Co-pilot — 90 Day Plan", phase P6 ("FS Component & App
> Organization").

## Why this structure

### Monorepo (pnpm workspaces + Turborepo)

The different packages (logic, styles, docs, CLI) evolve together and reference each other
(`workspace:*`). Turborepo caches and parallelizes `build`/`lint`/`test` while respecting the
dependency graph between packages (`dependsOn: ["^build"]`, etc.), without relying on an
external orchestrator.

### `packages/components` — logic and accessibility, no styles

Hooks, state management, and accessible behavior (ARIA, focus, keyboard) for each component.
Deliberately free of CSS: separating "what it does" from "how it looks" allows the logic to be
reused across projects with different styling, without dragging along classes or tokens that
don't apply.

### `packages/ui` — styles and tokens

Consumes `@se-faststore/components` and applies the visual layer. This is also where the
**CMS schema colocated with the component** convention lives (see below), because a UI
component and its CMS schema need to stay in sync, kept by the same person in the same change.

### B2C vs. B2B segmentation

Both `components` and `ui` split their `src/` into `b2c/` and `b2b/` folders — a folder-level
split, not separate packages (see [Current status](#current-status) for when that would change).
Each segment gets its own **package entry point** (`@se-faststore/ui`, `@se-faststore/ui/b2c`,
`@se-faststore/ui/b2b` — same for `components`), not just a source folder: the root entry point
(`.`) re-exports only `b2c/`, so a B2C-only project importing `@se-faststore/ui` never pulls in
B2B-only dependencies (e.g. `@faststore/core`, which several B2B components need and which is
a large, Next.js-coupled package) — it has to explicitly import from `@se-faststore/ui/b2b` to get
those. This is why the split lives in the package's entry points, not only its folder layout.

```
packages/ui/src/
├── b2c/<ComponentName>/...
└── b2b/<ComponentName>/...
```

### `packages/resolvers` — GraphQL for custom operations

Server-only GraphQL resolvers, typeDefs, and client query strings — no React, no styles,
organized by operation rather than by component (a component and the operations it needs
aren't always 1:1). See [its README](packages/resolvers/README.md), especially the note on why
a component whose logic touches this package can't just be `import`ed from `@se-faststore/ui` —
it has to be added with the CLI instead, which copies its source with the operation text
inlined so FastStore's own GraphQL codegen can see it.

### `packages/docs` — Storybook

Living documentation of what exists in `components` and `ui`.

### `packages/config` — shared config

Centralized `tsconfig.base.json`, `eslint.config.js`, and `prettier.config.js`, so each
package only extends them instead of redefining rules.

## Convention: CMS schema next to the component

FastStore v4 **only reads CMS schemas from the consuming project's local folder**
(`cms/faststore/*.jsonc`) — it does not auto-detect them from `node_modules`. That's why every
component in `packages/ui` lives alongside its schema:

```
packages/ui/src/<segment>/<ComponentName>/
├── <ComponentName>.tsx
├── <ComponentName>.module.css   (or .scss)
└── <ComponentName>.schema.jsonc
```

`packages/cli` (the `se-components add <ComponentName>` command) copies that `.schema.jsonc`
into the consuming project's `cms/faststore/components/`, instead of relying on every team to
copy it by hand — see [its README](packages/cli/README.md). For a component whose logic calls
a `packages/resolvers` operation, `add` copies the component's **full source** instead (with
the operation's query/mutation text inlined) rather than letting the consumer `import` it from
`node_modules` — see [`packages/resolvers/README.md`](packages/resolvers/README.md) for why a
plain npm import can never work for those.

## CI/CD

- **`.github/workflows/ci.yml`** — build+lint+test on every PR and push to `main`, required to
  pass before merging (branch protection on `main`).
- **`.github/workflows/release.yml`** — Changesets-driven versioning and publishing to the
  public npm registry (npmjs.com) under the `@se-faststore` org, on push to `main`. Authenticates
  with npm **trusted publishing** (OIDC, `id-token: write`): no npm token is stored anywhere, and
  every version gets a provenance attestation linking it to the commit and workflow run. Each
  package has `VTEX-US-SE/faststore-component-library` + `release.yml` set as its Trusted
  Publisher on npmjs.com; **a new package must be published once by hand (or with a temporary
  token) before its Trusted Publisher can be configured**, and renaming `release.yml` breaks
  publishing until the npm settings are updated. Consumers need no token or `.npmrc`. Versions published before the move live
  on GitHub Packages under the old `@vtex-us-se` scope and are no longer updated.
- **Changesets** (`.changeset/`) handles independent semver per package. Every publishable
  change is declared with `pnpm changeset`; on push to `main`, `release.yml` versions and
  publishes directly in the same run (no intermediate "Version Packages" PR — the VTEX-US-SE
  org disallows GitHub Actions from creating pull requests, org-wide).

## Current status

- **B2C**: `SeBanner`, ported end-to-end from `faststore-demoanalyst` (logic in `components`,
  styles + CMS schema in `ui`, a Storybook story in `docs`).
- **B2B**: `SeWelcomeBackMessage`, the first component ported from
  [`faststore-b2b-buyer-portal-kit`](https://github.com/VTEX-US-SE/faststore-b2b-buyer-portal-kit)
  — deliberately the simplest one in that kit (no GraphQL dependency) as a pilot for the b2c/b2b
  split. Needs `@faststore/core` (peer, optional) and only renders inside a real B2B session —
  no Storybook story, since it can't render meaningfully (or even bundle cleanly in Vite —
  `@faststore/core` is Next.js-server-coupled) outside an actual FastStore + Buyer Portal
  project.
- **B2B**: wave 1 of the rest of that kit — every component in it with no custom GraphQL:
  `SeActionHubBulletinBoard`, `SeCategoryBanners`, `SeFooterB2B`, `SeCustomProductCard`,
  `SeCustomShelfProduct` and `SeCustomCrossSellingShelf` (the last two over FastStore's native
  `useProductsQuery` / `CrossSellingShelf`). These do have Storybook stories: `docs` now mocks the
  `@faststore/core` root as well as `/experimental`, with a signed-in/signed-out session toggle.
- **B2B**: `SeRequestToBuy`, the first B2B component with its own GraphQL operation
  (`organizationRequest` → `seSubmitOrganizationRequest`, a Master Data write) on the
  source-copy mechanism. Wiring it alongside `SeAssemblySet` surfaced and fixed three
  `add-resolver` bugs: non-split operations defaulted to a `b2c/` folder FastStore never loads,
  the resolvers aggregator dropped fields when two operations extend the same type (`Mutation`),
  and the client wrapper duplicated the copied component's operation (fatal to codegen once the
  copies diverge).
- **B2B**: wave 2, the rest of the kit's 13 components — `SeRecentOrdersSpendOverview`,
  `SeDashboards`, `SeAddressSelector`, `SeProductGalleryB2B`, `SeCheckStockAndPricing` and
  `SePurchaseLists` — with six new `@se-faststore/resolvers` operations (`recentOrdersSpendOverview`,
  `dashboards`, `shopperAddresses`, `b2bProductFields`, `skuAvailability`, `purchaseLists`).
  All source-copy. `add-resolver` now writes FastStore query fragments (`src/fragments/`), which is
  what lets `b2bProductFields` reach the native product gallery. Fixed along the way: the kit's
  purchase-list mutations let any signed-in buyer edit any list by id, and its `AddressSelector`
  only worked after its navbar had run. **All 13 kit components are now in the library.** Still
  outside it: the kit's `NavbarB2B` and `ProductDetailsB2B` (not among the 13), and the
  `usb2b*` clones' extras (`RequestOrganization`, `PriceGate`, `TireSelector`, …).
- **B2B**: `SeAddToPurchaseList`, the kit's "Add to a purchase list" (left out of wave 2): a PDP
  section saving the selected SKU to one of the buyer's purchase lists, or a new one. Its picker
  also gives `SeCheckStockAndPricing` an "Add all to a purchase list" button — `se-components add`
  now copies a sibling component a copied component imports (`../<Name>/`) next to it, so the two
  share one copy of the picker and its operations (named apart from `SePurchaseLists`').
- **B2C**: `SeAssemblySet`, a customisable set builder ported from `poc-arbonne-clone`'s
  `AssemblySet`. First component needing its own `packages/resolvers` operation
  (`assemblySet`) — which is also why `se-components add` grew a second distribution mode: a
  component whose logic calls a GraphQL operation gets its full source copied into the
  consuming project (query/mutation text inlined at copy time), instead of a plain npm import,
  because FastStore's own GraphQL codegen can never see a `gql()` call made from inside
  `node_modules`. See [`packages/resolvers/README.md`](packages/resolvers/README.md).
- **B2C**: eight more presentational components ported from various demo accounts, none needing
  their own GraphQL operation: `SeMegaMenu` (`fs-mega-menu`), `SeBannerCarousel`
  (`faststore-usb2b9`), `SeCardsCarousel` (`faststore-demoanalyst`), `SeGridContent`,
  `SeHeroSection`, `SeLearnMoreSection` (all three from `faststore-usb2b5c`), `SeImageTiles`
  (`faststore-hughtestenv`), and `SeProductCardWithButton` (`demo-poc-grill-house`).
- **B2C**: two more presentational components, `SeHeader` (static site header: topbar, logo,
  search form, account area — from `faststore-usb2b5c`) and `SeValuePropCards` (value-proposition
  cards — from `faststore-usb2b6`, whose per-card cluster filter is now a `customerClass` prop
  instead of a custom GraphQL query). Four more candidates from that same pass were **not**
  ported because they need their own GraphQL: `SkuAccordion` (B2B order guides), `ClusterMenu`
  (customer-cluster lookup), `DoctorsHeader` (custom `doctors` query), and `ProductSpecifications`
  (needs a `ServerProduct` fragment extension for `specificationGroups`).
- **B2C**: `SeEditorialSplit`, `SeProductImageGrid`, `SeProductListing` (wraps the native product
  gallery; installed by `se-components add`'s source copy, see `packages/cli/README.md`), `SeProductReviews` (presentation only) and `SeFooter`, presentational sections first built by the store-clone pipeline, `SeVideoHero` (background video hero from a file, Vimeo or YouTube link, with a pause button and reduced-motion poster), plus new options on existing components: `SeImageTiles` captions
  below the image (`captionPosition`, `columns`, `aspectRatio`, `maxWidth`) and `SeGridContent`
  `columns` / `variant: "caption-below"`, now themed only through standard `--fs-*` tokens.
  `@se-faststore/components` pins `sanitize-html` below 2.17.2 so `next build` works (see
  Troubleshooting in [`IMPLEMENTATION.md`](IMPLEMENTATION.md)).
- **B2C**: `SeAvailabilityBanner`, an `SeBanner` that swaps to a fallback image when none of a
  CMS-entered list of SKUs is available, checked with one cart simulation through the existing
  `skuAvailability` operation (new `SE_AVAILABILITY_BANNER_QUERY`, its own operation name).
  Source-copy, with `SeBanner` copied alongside as a companion.
- Every component except `SeAssemblySet`, `SeAvailabilityBanner`, `SeProductListing`, `SeRequestToBuy`, the six
  wave-2 B2B components and `SeAddToPurchaseList` is installable today as a plain import from `@se-faststore/ui` (B2C) or
  `@se-faststore/ui/b2b` (B2B) from npm. Those need `se-components add`'s source copy, plus
  `add-resolver` for the ones with their own GraphQL — see above and each package README.
- CLI copies real schemas end-to-end (`se-components add <ComponentName>`), searching one
  segment folder deep under `dist/` so it doesn't need to know segment names.
- Real rich-text/markdown support (`textMode`) isn't implemented yet.

## Using this library in a project

See [`IMPLEMENTATION.md`](IMPLEMENTATION.md) for the step-by-step setup, a troubleshooting
table with exact error messages, and a verification checklist.

## Adding or changing a component

See [`CLAUDE.md`](CLAUDE.md) — the process to follow, especially for a component with its own
GraphQL operation, so it actually works in a real consuming project (not just in this repo's
own build/lint/test/Storybook) before it ships.

## Development

```bash
pnpm install
pnpm build    # turbo run build
pnpm dev      # turbo run dev (e.g. Storybook)
pnpm lint
pnpm test
```
