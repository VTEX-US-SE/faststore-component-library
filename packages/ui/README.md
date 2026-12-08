# @se-faststore/ui

> **No official support.** Maintained by VTEX's Solutions Engineering team for demos and proofs
> of concept; not a VTEX product and not covered by VTEX support. See the
> [repository README](https://github.com/VTEX-US-SE/faststore-component-library#readme).

Styles and tokens that consume the logic from
[`@se-faststore/components`](../components/README.md).

## Convention: CMS schema colocated with the component

FastStore v4 **only** reads CMS schemas from the consuming project's local folder
(`cms/faststore/*.jsonc`) — it does not auto-detect them from `node_modules`. That's why every
component published from this package must live alongside its schema file:

```
packages/ui/src/<segment>/<ComponentName>/
├── <ComponentName>.tsx
├── <ComponentName>.module.css   (or .scss)
└── <ComponentName>.schema.jsonc
```

This lets [`@se-faststore/cli`](../cli/README.md) copy the corresponding `.schema.jsonc` into the
consuming project's `cms/faststore/`, without the team having to keep it in sync by hand.

**A component whose logic (in `@se-faststore/components`) calls a GraphQL operation from
[`@se-faststore/resolvers`](../resolvers/README.md) must always be added with
`se-components add <ComponentName>`, never imported directly from this package** — `add`
detects this and copies the component's full source instead of just its schema, so its
`gql(...)` calls end up as literal text inside your own project (see
[`packages/resolvers/README.md`](../resolvers/README.md#read-this-first-two-ways-a-component-reaches-this-package)
for why a plain `import` can't work for these). `SeAssemblySet` below needs this; `SeBanner`
doesn't.

## Convention: every CSS Modules selector needs a local class or id

Never write a `.module.scss` selector — including a `[data-fs-*]` attribute hook — as a
top-level rule with no local class anywhere in its chain. Storybook's Vite build accepts it, but
webpack's `css-loader` (what Next.js actually uses for CSS Modules) throws `Syntax error:
Selector "..." is not pure (pure selectors must contain at least one local class or id)`, which
only surfaces once a real project tries to build — this is exactly what happened with
`SeBannerCarousel`'s `[data-fs-banner-carousel-arrows]`. Nest the selector inside the
component's own local class instead:

```scss
// Wrong — top-level, no local class in the chain:
[data-fs-my-thing] {
  button { ... }
}

// Right — nested inside the component's own class:
.myComponent {
  [data-fs-my-thing] {
    button { ... }
  }
}
```

`pnpm --filter @se-faststore/ui test` runs `scripts/validate-css-module-purity.mjs`, which compiles
every `.module.scss` with the real Sass compiler and re-applies this exact rule — run it before
assuming a new component's styles are fine just because Storybook renders them.

## B2C vs. B2B entry points

- `@se-faststore/ui` (root) — B2C only. `import { SeBanner } from '@se-faststore/ui'`.
- `@se-faststore/ui/b2b` — B2B only. `import { SeWelcomeBackMessage, SeFooterB2B } from '@se-faststore/ui/b2b'`.

The root entry point deliberately does **not** re-export B2B components, so a B2C-only project
never pulls in B2B-only dependencies (`@faststore/core`, in particular) just by importing
`@se-faststore/ui`.

## Components

### B2C

- **`SeBanner`** — hero/banner section with a full-bleed image mode and a text+CTA mode.
  Ported from `faststore-demoanalyst`'s `Banner` component, decoupled from Next.js
  (`next/router`/`next/image` replaced with native `<a>`/`<img>` + an optional `imageLoader`
  prop, with a real `srcSet` — see `imageWidths`). See
  [`SeBanner.tsx`](src/b2c/SeBanner/SeBanner.tsx) and
  [`SeBanner.schema.jsonc`](src/b2c/SeBanner/SeBanner.schema.jsonc).
  No GraphQL — safe to `import` directly, or add via the CLI.

- **`SeAvailabilityBanner`** <a id="seavailabilitybanner"></a> — `SeBanner` plus a stock check:
  takes the main `image`, a `fallbackImage` (optional `fallbackMobileImage`) and `skuIds`, a
  comma-separated list of SKU ids (`"123, 456"`). It runs one VTEX **cart simulation** for all of
  them at the shopper's session country/postal code (nothing is added to a cart; `sellerId`
  defaults to `"1"`) and shows the fallback only when **none** of the SKUs is `available`.
  Holds the image back while the check runs (text, CTA and the banner's size render right
  away), so the main image never flashes before the fallback; if the check fails it shows the
  main image, so a checkout hiccup never hides a campaign. Every other prop/CMS field is `SeBanner`'s. **Must be added with
  `se-components add SeAvailabilityBanner`** (its stock query has to be inlined into your `src/`;
  `SeBanner`'s source is copied next to it as a companion), plus
  `se-components add-resolver skuAvailability` for the `seSkuAvailability` resolver. The wrapper
  exposes `data-se-availability-banner="idle|loading|available|unavailable|error"` for QA. See
  [`SeAvailabilityBanner.tsx`](src/b2c/SeAvailabilityBanner/SeAvailabilityBanner.tsx) and
  [`SeAvailabilityBanner.schema.jsonc`](src/b2c/SeAvailabilityBanner/SeAvailabilityBanner.schema.jsonc).

- **`SeAssemblySet`** <a id="seassemblyset"></a> — customisable set builder ("build your own
  kit") for a parent SKU with a VTEX assembly option (catalog attachment). Ported from
  `poc-arbonne-clone`'s `AssemblySet`. Takes a `skuId` prop rather than a router query param, so
  page composition stays the consuming project's own decision. **Must be added with
  `se-components add SeAssemblySet`** (copies full source with its GraphQL operations inlined —
  see the note above and [`packages/resolvers/README.md`](../resolvers/README.md)); a plain
  `import` from this package will render but never actually fetch data. See
  [`SeAssemblySet.tsx`](src/b2c/SeAssemblySet/SeAssemblySet.tsx) and
  [`SeAssemblySet.schema.jsonc`](src/b2c/SeAssemblySet/SeAssemblySet.schema.jsonc).
  Every fixed string (summary, stepper, out-of-stock, confirmation modal, screen-reader labels)
  is a `labels` prop / CMS field; anything left empty stays in English. A store that already
  copied the component keeps its old copy: delete `src/components/sections/SeAssemblySet` and
  re-run `add` to pick this up.

- **`SeMegaMenu`** — desktop hover mega menu + mobile drawer navigation, up to 3 levels of
  categories. Ported from `fs-mega-menu`. No GraphQL — safe to `import` directly, or add via
  the CLI.

- **`SeBannerCarousel`** — auto-playing banner carousel with arrows, dots, and touch swipe.
  Ported from `faststore-usb2b9`, navigation/autoplay/swipe reimplemented natively (no added
  `swiper` dependency). No GraphQL.

- **`SeCardsCarousel`** — static row of promo cards (no scroll/drag behavior in the original,
  ported faithfully). Ported from `faststore-demoanalyst`. No GraphQL.

- **`SeGridContent`**, **`SeHeroSection`**, **`SeLearnMoreSection`** — presentational content
  sections ported from `faststore-usb2b5c`, with hardcoded client content replaced by CMS props
  and `--fs-*` design tokens. No GraphQL. `SeGridContent` takes `columns` (1–4, default 4) and
  `variant` (`overlay`, the default, or `caption-below`), and reads only standard FastStore theme
  tokens (`--fs-color-action-bkg`, `--fs-color-action-text`, `--fs-color-neutral-bkg`,
  `--fs-color-text`), so it follows the store's theme instead of a built-in blue.

- **`SeImageTiles`** — grid of 2–4 image tiles. Ported from `faststore-hughtestenv` (merges what
  were two near-identical components, `imagetiles`/`imagetiles3`, differing only in tile count).
  Optional `captionPosition: "below"` (each tile's `title` and `linkLabel` under the image),
  `columns` (2–4, keeps up to 2 on mobile), `aspectRatio` and `maxWidth`; without them it renders
  exactly as before. No GraphQL.

- **`SeEditorialSplit`** — full-bleed editorial images side by side (stacked on mobile), each
  with an optional caption and arrow link. `columns` (1–3), `aspectRatio` (`3:4`, `4:5`, `1:1`)
  and `captionPosition` (`below` or `overlay`). Built by the store-clone pipeline. No GraphQL.

- **`SeVideoHero`** — full-bleed background video with the caption bar of a hero (title,
  subtitle, arrow link) below it or over its bottom edge. Autoplays muted and looping, never
  under `prefers-reduced-motion` (it shows the `poster` instead), and always has a pause/play
  button. Optional portrait `video.mobileSrc` under 768px; `aspectRatio` (`16:9`, `21:9`, `4:3`)
  and `mobileAspectRatio` (`2:3`, `9:16`, `1:1`). Without `video.src` it renders the poster as
  a still hero. `video.src` and `video.mobileSrc` also take a Vimeo or YouTube link (watch,
  share, Shorts or embed URL): it plays in the provider's muted background player, sized to
  cover the frame (Vimeo reports its real aspect ratio; YouTube is taken as 16:9), and the pause
  button drives it through the player's postMessage API. No GraphQL.

- **`SeProductImageGrid`** — dense grid of product cut-out images on a light background, each
  linking to its product page, no names or prices ("shop the look" walls). `columns.desktop` /
  `columns.mobile` (default 6 / 4) and an empty-state message. Items are typed in the CMS today;
  a catalog-driven mode is planned. Built by the store-clone pipeline. No GraphQL.

- **`SeProductReviews`** — PDP reviews block: star row, average line, "log in to review" link,
  sort and filter toggles, and the review list or an empty state. Presentation only: reviews come
  from the `reviews` prop (empty by default); a VTEX Reviews and Ratings data source would be a
  separate source-copy component. Built by the store-clone pipeline. No GraphQL.

- **`SeProductListing`** — PLP/search listing: a category title (last breadcrumb item, or a
  `title` override) above FastStore's native product gallery, so facets, sorting, load more, SEO
  links and analytics keep working. `columns.mobile` / `columns.desktop` (default 2 / 4),
  `imageAspectRatio` (`2:3`, `3:4`, `1:1`), `edgeToEdge` and `uppercase`; every label and sort
  option is a prop. An error boundary shows `labels.errorMessage` if the gallery throws. Desktop
  filters stay core's sidebar (a desktop drawer would need core support). **Install with
  `se-components add SeProductListing`** (source copy): it must run against the store's own
  `@faststore/core`, so it isn't exported from this package's barrels. Its story mocks the page
  context and the gallery. Built by the store-clone pipeline.

- **`SeFooter`** — B2C store footer: up to 4 link columns (a column whose items have no URL
  becomes a text column), logo, social links (sprite icon name or custom image), copyright, and
  optional incentives and payment-method rows. Columns collapse into accordions below
  `accordionBreakpoint` (`notebook` 1024px, or `tablet` 768px). Its field names follow the native
  `Footer` schema where they overlap. Built by the store-clone pipeline. No GraphQL.

- **`SeProductCardWithButton`** — product card with an image, price, and a CTA button. Ported
  from `demo-poc-grill-house`, rebuilt self-contained (the original wrapped a `DefaultProductCard`
  that doesn't exist in this library). No GraphQL.

- **`SeHeader`** — static site header: optional topbar, logo, search form (`onSearch` callback or
  `search.action` GET URL) and account/login area. Ported from `faststore-usb2b5c`; every block
  renders only if its props are given. Give it only `topbar` to stack a promo/utility bar above
  FastStore's native Navbar (which keeps search, account and the cart). No GraphQL.

- **`SeValuePropCards`** — responsive grid of value-proposition cards (icon, title, text,
  optional CTA) with optional per-card `languagesToShow`/`clustersToShow` filtering driven by
  `locale`/`customerClass` props. Ported from `faststore-usb2b6`; Swiper replaced by a native CSS
  grid, and the source's custom cluster query replaced by the `customerClass` prop. No GraphQL.

### B2B

- **`SeWelcomeBackMessage`** — signed-in B2B greeting (`Welcome back, <name>`). Ported from
  [`faststore-b2b-buyer-portal-kit`](https://github.com/VTEX-US-SE/faststore-b2b-buyer-portal-kit).
  Needs `@faststore/core` (peer, optional — only required if you actually import from
  `@se-faststore/ui/b2b`) and a real FastStore project with the Buyer Portal plugin enabled and a
  B2B session; renders nothing (returns `null`) outside of one. See
  [`SeWelcomeBackMessage.tsx`](src/b2b/SeWelcomeBackMessage/SeWelcomeBackMessage.tsx).

The components below are the rest of that kit's "wave 1": everything in it that needs no custom
GraphQL operation, so all are plain npm imports from `@se-faststore/ui/b2b` (same optional
`@faststore/core` peer). Ported with the kit's `swiper` carousels and JS screen-size hooks
replaced by CSS (scroll-snap strips, media queries), so there's no extra dependency and no
desktop-then-mobile re-render on first load. The kit expects every store's theme to define a set of
custom `--background-color-*` tokens; these components fall back to the kit's documented neutral
values when they're missing, instead of rendering transparent backgrounds.

- **`SeActionHubBulletinBoard`** — signed-in B2B home widgets: quick-action links (hidden below
  1024px, as in the kit) beside a short labelled announcements list. Renders nothing outside a B2B
  session. No GraphQL.

- **`SeCategoryBanners`** — up to three promo banners: a row on desktop, a swipeable strip on
  mobile. No GraphQL.

- **`SeFooterB2B`** — footer with up to four link columns (accordion on mobile), newsletter signup
  through FastStore's native `subscribeToNewsletter` mutation, social icons and a logo/contact/
  copyright bottom bar. Newsletter labels and success/error messages are CMS props. Unlike the
  kit, a failed subscription actually shows its error message.

- **`SeCustomProductCard`** — login-gated product card: signed-in shoppers see the price (or price
  range across offers, formatted in the session's own currency) and a "View item" link;
  anonymous ones see "Login for price", linking to a `loginUrl` prop (default `/login`, FastStore's
  own login page — the kit read it from `discovery.config`, which a published package can't
  import). Not a CMS section on its own; used by the two shelves below.

- **`SeCustomShelfProduct`** — product shelf by term / sort / collection or category facets,
  through FastStore's native `useProductsQuery`, rendered with `SeCustomProductCard`.

- **`SeCustomCrossSellingShelf`** — **PDP only**: FastStore's native `CrossSellingShelf` section
  ("who bought / saw this also...") with its card swapped for `SeCustomProductCard` (via
  `getOverriddenSection`). Uses the default `loginUrl`.

- **`SeRequestToBuy`** — "request buyer access" form for prospective organizations, stored in
  Master Data through `@se-faststore/resolvers`' `organizationRequest` operation. The first B2B
  component with **its own GraphQL**, so — like `SeAssemblySet` — it must be added with
  `se-components add SeRequestToBuy` (source copy, mutation text inlined) plus
  `se-components add-resolver organizationRequest`, never imported from the package: with no
  codegen entry for its mutation, FastStore's lazy-query hook fails at render. Needs the Master
  Data entity + app key/token described in the
  [resolvers README](../resolvers/README.md#organizationrequest-b2b). Labels and messages are CMS
  props; unlike the kit, the submit button stays enabled (except while sending) so a missing
  field actually shows its validation message.

**Wave 2** — the rest of the kit, all with **their own GraphQL**: each must be added with
`se-components add <Component>` (source copy) plus the `add-resolver` operations listed, never
imported from the package (see the [resolvers README](../resolvers/README.md#buyer-portal-kit-wave-2-b2b)).
All render nothing (or a sign-in prompt) outside a B2B session, format money in the session's
own locale and currency (the kit hardcoded `en-US`/`USD`), and replace the kit's `swiper`,
`papaparse`, `react-hot-toast` and `@faststore/ui` overlays with plain CSS and self-contained
dialogs — so a store installs no extra dependency, and nothing needs FastStore's `UIProvider`.

- **`SeRecentOrdersSpendOverview`** — the buyer's latest orders (status badges grouped from OMS's
  ~30 workflow statuses) next to a monthly spend bar chart. `add-resolver recentOrdersSpendOverview`.
  The chart needs the account's custom spend-overview IO app; without it the panel is hidden.
  Fixes the kit's "Delivered" badge (`border-radius` where `background-color` was meant).
- **`SeDashboards`** — four tiles: open orders, low-stock alerts (opens a drawer listing the
  SKUs), remaining budget percentage, orders pending approval. `add-resolver dashboards`. Mobile
  is a scroll-snap row: the kit's Swiper imported global CSS from inside the component, which
  Next.js rejects outside `_app`.
- **`SeAddressSelector`** — "Ship to" dropdown of the buyer's saved addresses (`addressType` prop,
  default `commercial`); picking one points FastStore's session (regionalization) at it, and a
  session with no postal code yet gets the default shipping address. `add-resolver
  shopperAddresses`. Works on its own — the kit's only worked after its navbar had filled
  localStorage.
- **`SeProductGalleryB2B`** — PLP/search gallery: FastStore's native `ProductGallery` section
  (facets, sorting, pagination) with a list-style B2B card — login-gated price range across the
  product's SKUs and a "View options" SKU matrix that adds several SKUs to the cart at once
  (through FastStore's own `useBuyButton`). `add-resolver b2bProductFields`, which writes the
  `ClientManyProducts` fragment. **Source-copy only, like `SeProductListing`** (it overrides a
  native section), so it isn't exported from `@se-faststore/ui/b2b`. Catalog descriptions are shown
  as plain text, never injected as HTML.
- **`SeCheckStockAndPricing`** — worksheet: add SKUs by Ref ID (search) or a `refId,quantity`
  CSV (`,` or `;`, quoted fields; template generated in the browser instead of the kit's Google
  Drive link), see session price and live stock, edit quantities, add all to cart. A SKU whose
  stock turns out lower than its quantity is capped (out of stock drops to 0).
  `add-resolver skuAvailability` **and** `add-resolver b2bProductFields`. Pair it with
  `SeAddressSelector` (stock is simulated at the session's postal code). Its "Add all to a
  purchase list" button is `SeAddToPurchaseList`'s picker (`addToListLabel`, `purchaseListsUrl`),
  imported from the sibling folder — `add` copies that folder too, so `add-resolver purchaseLists`
  is needed as well.
- **`SePurchaseLists`** — the buyer's and their organization's shared purchase lists: create,
  open (`?list=<id>` deep link), add SKUs by Ref ID, edit quantities (debounced saves), add the
  list to the cart; rename / share / delete for the owner only. `add-resolver purchaseLists`
  **and** `add-resolver b2bProductFields`. Needs the `PL` Master Data entity and app key/token.
- **`SeAddToPurchaseList`** — PDP section: an "Add to a purchase list" button for the product's
  selected SKU (`quantity` units, from FastStore's `usePDP`), opening a drawer with the buyer's
  own and organization-shared lists; picking one adds the SKU, or a new list can be created with
  it. A success can link to the list on the `SePurchaseLists` page (`listsUrl`, `?list=<id>`);
  anonymous shoppers get a sign-in link. The picker itself is exported as
  **`SeAddToPurchaseListButton`** (`products: { skuId, quantity }[]`, same labels), which is what
  `SeCheckStockAndPricing` reuses. `add-resolver purchaseLists`. Reads the PDP's page context, so
  it only works as a PDP section (or with `products` passed in).
