# Implementation guide: using this library in a FastStore v4 project

Step-by-step for a new project, plus troubleshooting for issues found integrating
`SeAssemblySet` into a real store. If you hit an error not listed here, check
`packages/resolvers/README.md` and `packages/cli/README.md` first — they cover the
architecture; this file covers the setup flow and known failure modes.

## 1. Prerequisites

- A VTEX account with a product catalog
- The Node version your `@faststore/core` requires (`>=20.9.0` for 4.11), Yarn (the official
  `vtex-sites/starter.store` template uses Yarn)

## 2. Create the project

```bash
gh repo create your-org/faststore-my-demo --template vtex-sites/starter.store --private --clone
cd faststore-my-demo
yarn
yarn dev   # confirm it boots before changing anything
```

## 3. Install

The packages are public on npm: no token, no `.npmrc`, nothing to configure in WebOps.

```bash
yarn add @se-faststore/components @se-faststore/ui @se-faststore/resolvers
yarn add -D @se-faststore/cli
```

Already using the old `@vtex-us-se/*` packages from GitHub Packages? See
[Migrating an existing project from `@vtex-us-se`](#migrating-an-existing-project-from-vtex-us-se).

## 4. Transpiling this library and `@faststore/core`

Both `@se-faststore/components`/`@se-faststore/ui` and `@faststore/core` ship code Next.js's
bundler doesn't transpile by default for packages under `node_modules` (`@faststore/core`
ships raw, uncompiled TypeScript for its `/api` and `/experimental` subpaths in particular).
Add to `discovery.config.js`:

```js
experimental: {
  transpilePackages: ['@faststore/core', '@se-faststore/components', '@se-faststore/ui'],
}
```

This is the standard, documented Next.js mechanism for this situation (`transpilePackages`) —
not a workaround. If you ever suspect two separate copies of `@faststore/core` got installed
(which would mean two separate `sessionStore`/`cartStore` singletons — e.g. a set added via
`SeAssemblySet` not showing up in the native minicart), check:

```bash
find node_modules -path "*/@faststore/core/package.json"
```

One result is healthy. If you get more than one, resolve the version conflict causing the
duplicate (check your lockfile) before assuming anything else is wrong.

## 5. Simple component first: `SeBanner`

```tsx
import { SeBanner } from '@se-faststore/ui'
```

Use it anywhere, confirm it renders, before moving on — this has no GraphQL dependency, so it
isolates "is the library wired up at all" from anything resolver-related.

## 6. `SeAssemblySet`: copy the component

```bash
npx se-components add SeAssemblySet
```

This copies the CMS schema **and** the component's full source (with its GraphQL operations
inlined) into `src/components/sections/SeAssemblySet/` — see
[`packages/resolvers/README.md`](packages/resolvers/README.md) for why a plain
`import { SeAssemblySet } from '@se-faststore/ui'` doesn't work for this component. It also
creates/updates `src/components/index.tsx`, registering the **local copy**:

```tsx
import { SeAssemblySet } from './sections/SeAssemblySet/SeAssemblySet'

export default {
  SeAssemblySet,
}
```

## 7. `SeAssemblySet`: wire the server-side resolver

```bash
npx se-components add-resolver assemblySet
```

This splits the resolver across FastStore's two fixed namespaces automatically:
`src/graphql/vtex/resolvers/assemblySetResolver.ts` (the `StoreProduct.assemblyOptions` field
extension) and `src/graphql/thirdParty/resolvers/assemblySetResolver.ts` (the
`seAddComposedSet` mutation and the `SeAssemblyItem` type), and creates or merges into both
namespaces' `resolvers/index.ts`. Fill in `storeId`/`environment`/`checkoutBaseUrl` in the
generated resolver file if they weren't auto-detected from `discovery.config.js`.

## 8. Generate and upload the CMS schema

```bash
vtex content generate-schema cms/faststore/components cms/faststore/pages -o cms/faststore/schema.json
grep -A 5 '"SeAssemblySet"' cms/faststore/schema.json   # confirm it's in there

node -e "console.log(require('./discovery.config.js').api.storeId)"
vtex whoami   # confirm this matches before uploading

vtex content upload-schema cms/faststore/schema.json
```

Do **not** use `yarn cms-sync` / `faststore cms-sync` — that flow is legacy; `vtex content` is
the current one.

## 9. Catalog prerequisite

The SKU you use needs an **assembly option configured in VTEX Catalog** (Custom Fields /
attachment). Without one, `assemblyOptions` resolves to `[]` and the component renders nothing
— no error.

## 10. Add the section and verify

1. **Admin → Storefront → Content** → open the PDP (or whichever page/template) → add the
   `SE Assembly Set` section → set `skuId` to a product with an assembly option → Publish.
2. Restart `yarn dev` if it was already running (picks up the new GraphQL types).
3. Scroll to the section — it's lazy-mounted (`ViewportObserver`), so it won't render until it's
   in view. A headless browser or a hidden tab can make it look broken when it isn't; scroll to
   it (or wait) before concluding it's not rendering.
4. Run through the [verification checklist](#verification-checklist) below.

---

## Migrating an existing project from `@vtex-us-se`

Up to the versions below, the library was published as `@vtex-us-se/*` on GitHub Packages,
which needed a `read:packages` token, an `.npmrc` and `GITHUB_TOKEN` in every build. It now
lives on the public npm registry as `@se-faststore/*`. The `@vtex-us-se` packages get no more
updates.

| Old package (last version) | New package (first version) |
|---|---|
| `@vtex-us-se/components@0.11.0` | `@se-faststore/components@0.12.0` |
| `@vtex-us-se/ui@0.11.0` | `@se-faststore/ui@0.12.0` |
| `@vtex-us-se/resolvers@0.5.0` | `@se-faststore/resolvers@0.6.0` |
| `@vtex-us-se/cli@8.1.0` | `@se-faststore/cli@9.0.0` |

Between those pairs only the name changed, so if the project is already on the last
`@vtex-us-se` versions the migration is purely mechanical. If it's on older ones, it also picks
up every change in between: read the packages' `CHANGELOG.md` first.

The steps below were run end to end on a project installed from GitHub Packages with Yarn 1
(what `vtex-sites/starter.store` uses), with `GITHUB_TOKEN` **unset** from step 1 onward. Do
it on a branch.

### Step 1: remove the GitHub Packages config from `.npmrc`

```bash
sed -i '' '/@vtex-us-se:registry/d; /npm\.pkg\.github\.com/d' .npmrc
[ -s .npmrc ] || rm .npmrc
```

(On Linux, `sed -i` without the `''`.) The second line deletes `.npmrc` if nothing else was in
it. Do this **before** removing `GITHUB_TOKEN` from any environment: while `.npmrc` still
references `${GITHUB_TOKEN}`, every `yarn install`/`yarn add` without that variable fails with
`Failed to replace env in config: ${GITHUB_TOKEN}`, even for packages that have nothing to do
with GitHub Packages.

### Step 2: remove the old packages

```bash
grep -o '"@vtex-us-se/[a-z-]*"' package.json | tr -d '"' | sort -u | xargs yarn remove
```

This removes exactly the `@vtex-us-se/*` packages the project lists, whichever subset that is
(listing one it doesn't have makes `yarn remove` fail). Use `xargs`, not
`yarn remove $(...)`: zsh (the macOS default) doesn't split that into separate arguments, and
yarn fails with `This module isn't specified in a package.json file`.

### Step 3: install the new ones

Add the `@se-faststore` version of each package step 2 removed. All of them:

```bash
yarn add @se-faststore/components@^0.12.0 @se-faststore/ui@^0.12.0 @se-faststore/resolvers@^0.6.0
yarn add -D @se-faststore/cli@^9.0.0
```

No token needed. After this, `yarn.lock` has no `npm.pkg.github.com` entries left:
`grep -c npm.pkg.github.com yarn.lock` prints `0`.

### Step 4: rewrite the remaining imports

The packages are gone from `package.json`, but the project still imports them by name in a
few places:

- files `se-components add-resolver` generated, `src/graphql/{vtex,thirdParty}/resolvers/*Resolver.ts`
  (`import { create...Resolver } from '@vtex-us-se/resolvers/...'`)
- `src/components/index.tsx`, for components `se-components add` registered as plain imports
  (`SeBanner`, etc.)
- `discovery.config.js`'s `experimental.transpilePackages`
- any imports you wrote yourself

```bash
grep -rlI "@vtex-us-se/" . --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.next \
  --exclude-dir=.faststore --exclude=yarn.lock --exclude=package-lock.json --exclude=package.json \
  | xargs sed -i '' 's#@vtex-us-se/#@se-faststore/#g'
```

Components installed with source copy (`SeAssemblySet`, `SeProductListing`, `SeRequestToBuy`,
the wave-2 B2B components, `SeAddToPurchaseList`) need nothing: the CLI already rewrote their
imports to relative ones when it copied them, so their folders don't mention either scope. Don't
re-run `se-components add` for them unless you want the newer source. The command never
overwrites existing files, so to take a fresh copy delete the folder first and re-apply any
local edits.

### Step 5: clear build caches

```bash
rm -rf .faststore .next
```

`.faststore/` is FastStore's working copy of `src/`. If a stale one still has the old imports,
it can produce `Cannot find module '@vtex-us-se/...'` errors after `src/` is already fixed.

### Step 6: verify

- [ ] `grep -rnI "vtex-us-se" . --exclude-dir=node_modules --exclude-dir=.git` returns nothing
- [ ] `grep -c npm.pkg.github.com yarn.lock` prints `0`
- [ ] `rm -rf node_modules && yarn install --frozen-lockfile` succeeds with `GITHUB_TOKEN` unset
- [ ] `yarn dev` boots, and every section using this library renders. For source-copy
      components, confirm their data still loads (e.g. `SeAssemblySet` shows its options on the
      PDP).
- [ ] `yarn build` completes

### Step 7: clean up the environment

Once the branch is merged and deployed:

- Remove `GITHUB_TOKEN` from WebOps Settings and from any CI that builds the store, if nothing
  else uses it.
- Revoke the personal access token if it was created only for this library.

---

## Troubleshooting

| Error / symptom | Cause | Fix |
|---|---|---|
| `Failed to replace env in config: ${GITHUB_TOKEN}` on any `yarn install` / `yarn add` | `.npmrc` still has the old `//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}` line, and `GITHUB_TOKEN` isn't set in this environment (local shell, WebOps, CI). | Remove the `@vtex-us-se` lines from `.npmrc`, see [Migrating an existing project](#migrating-an-existing-project-from-vtex-us-se), step 1. Don't put the token back just to make the error go away: the packages no longer need it. |
| `Cannot find module '@vtex-us-se/...'` at build or dev time, after migrating | A file still imports the old scope: usually a generated `*Resolver.ts`, `src/components/index.tsx`, or a stale `.faststore/` copy. | Run steps 4 and 5 of [Migrating an existing project](#migrating-an-existing-project-from-vtex-us-se). |
| `vtex content generate-schema -o cms/faststore/schema.json -b vtex.faststore4` errors out | That invocation (no explicit input paths, `-b` branch flag) isn't valid for this command. | Pass the input directories explicitly instead: `vtex content generate-schema cms/faststore/components cms/faststore/pages -o cms/faststore/schema.json`. |
| `GraphQLError: Syntax Error: Unexpected description, only GraphQL definitions support descriptions.` | A `"""..."""` doc block was placed directly over an `extend type`/`extend input` in a `.graphql` file — graphql-js only allows descriptions on definitions, not extensions. | Fixed in `@se-faststore/resolvers` ≥0.2.1. If you still hit this in a **custom** `.graphql` file of your own, move the description onto the field instead of the `extend type` line. |
| `Undefined mixin. @include focus-ring;` (or similar Sass error inside `@faststore/ui`'s compiled styles) | Two copies of `@faststore/ui`/`@faststore/components` installed at different versions — one hoisted, one nested under `@faststore/core` — and Sass compiled across the mismatch. | Fixed in `@se-faststore/ui` ≥0.2.1 (moved to `peerDependencies`). On 0.2.0, add to your project's `package.json` and reinstall: `"resolutions": { "@faststore/ui": "<your @faststore/core version>", "@faststore/components": "<same>" }`. |
| `Cannot find module '@se-faststore/resolvers/thirdParty'` (or any subpath the package doesn't export) | `add-resolver` used to conflate `--namespace` (your project's folder) with the package's own npm export subpath. | Fixed in `@se-faststore/cli` ≥2.1.0 — the subpath is now derived from the installed package, independent of `--namespace`. Upgrade the CLI. |
| `src/graphql/thirdParty/resolvers/index.ts` (or `src/components/index.ts`) contains invalid/placeholder content, or is empty | These aggregator files used to be left entirely to hand-write. | Fixed — both `add` and `add-resolver` now scaffold them when missing, and safely merge into simple existing shapes. Delete the broken file and re-run the command. |
| `SeAssemblySet not found. Add a new component for this section or remove it from the CMS` | Registered from the wrong package (`@se-faststore/components/b2c` instead of `@se-faststore/ui`) — `components` only exports the hook/utils, not the rendered component. | Re-run `se-components add SeAssemblySet` — it registers the correct local copy automatically. |
| Section registered in the CMS, but nothing renders on the PDP, no error at all | Either (a) `src/components/index.tsx` got shadowed by `@faststore/core`'s own `src/customizations/src/components/index.tsx` stub because your file was named `index.ts` (webpack resolves `.tsx` first — an `.ts` file with the same base name is silently never used), or (b) the component was `import`ed from the npm package instead of added via the CLI, so its GraphQL never registers with codegen. | (a) Confirm the file is `src/components/index.tsx`, not `.ts`. (b) Use `se-components add SeAssemblySet`, not a plain import — see the Troubleshooting entry above and `packages/resolvers/README.md`. |
| Component renders its skeleton/empty state forever, `groups` always `[]`, no network error visible | The GraphQL query/mutation was never registered by this project's own codegen — usually because it was imported as a constant (`gql(SOME_IMPORTED_CONST)`) rather than inlined as literal text. | Use `se-components add`'s source-copy mode (automatic for `SeAssemblySet`) — never hand-import the hook from `@se-faststore/components`. If you wrote your own component against `add-resolver`'s generated client wrapper, confirm that file has the literal query text, not an import (CLI ≥2.1.0 generates it inlined already). |
| `next build` fails with `ESM packages (htmlparser2) need to be imported` (via `SeBanner`'s `useSanitizedHtml`) | `sanitize-html` ≥2.17.6 depends on `htmlparser2` 12, which is ESM-only; webpack can't `require()` it. `@se-faststore/components` ≤0.5.0 allowed `sanitize-html@^2.13.0`, which now resolves to those versions. | Fixed in the next `@se-faststore/components` release (pinned to `>=2.13.0 <2.17.2`, which uses the CommonJS `htmlparser2` 8). On ≤0.5.0, add `"resolutions": { "sanitize-html": "2.17.1" }` to your project's `package.json` and reinstall. |
| `TypeError: Cannot destructure property 'context' of '(0 , i.useContext)(...)' as it is null` from a library component (e.g. `useSeProductListingTitle`), or a native section wrapped by one rendering nothing | The component's code runs from `node_modules`, where `@faststore/core` resolves to `node_modules/@faststore/core` — a second copy whose `PageProvider` context the app never provides. Only files in the project's own `src/` get the running app's `@faststore/core` (`.faststore/tsconfig.json` `paths`). | Install it with `se-components add <Component>`, which copies components marked `@se-components source-copy: core-runtime` (like `SeProductListing`) into `src/components/sections/`. Never import such a component from `@se-faststore/ui` directly. |
| `Module parse failed: Unexpected token` pointing into `node_modules/@faststore/core` or this library | Missing `transpilePackages` config — see [step 4](#4-transpiling-this-library-and-faststorecore). | Add the `transpilePackages` entry to `discovery.config.js`. |
| `Syntax error: Selector "..." is not pure (pure selectors must contain at least one local class or id)` pointing into a `@se-faststore/ui` component's `.module.scss` | The selector (usually a `[data-fs-*]` attribute hook) was declared with no local class anywhere in its chain — webpack's `css-loader`, which Next.js uses for CSS Modules, rejects that. Storybook's Vite build doesn't enforce this rule, so the component can look completely fine in this repo and still fail here. | Fixed in `@se-faststore/ui` ≥0.3.1 for `SeBannerCarousel`. If you hit it in a newer/custom component, upgrade `@se-faststore/ui`, or nest the offending selector inside the component's own local class block (see `SeBanner`'s `[data-fs-*]` selectors for the pattern) rather than leaving it as a top-level attribute selector. |
| Codegen fails with `Not all operations have an unique name: SeAddComposedSet` (or any `Se…` operation) and generates nothing | The same operation is defined twice under `src/` with different text — usually `add-resolver`'s `src/utils/<op>.ts` wrapper next to a copied component's hook, after an upgrade re-copied one but not the other. Two byte-identical copies pass, which is why this only appears later. | Delete the `src/utils/` wrapper if nothing but the copied component uses it (CLI ≥6.0 no longer creates it when the operation is already defined, and `add` warns about existing duplicates). |
| `Cannot return null for non-nullable field Mutation.seAddComposedSet` (or another custom field) right after adding a second operation | `src/graphql/thirdParty/resolvers/index.ts` combined the operations with `{ ...a, ...b }`: both define `Mutation`, so the spread kept only the last one's fields. | CLI ≥6.0 writes a per-type merge and rewrites the old spread shape on the next `add-resolver`. By hand: merge each type's fields (`Mutation: { ...a.Mutation, ...b.Mutation }`), never the maps themselves. |
| A custom operation's typeDef/resolver sits under `src/graphql/b2c/` and the field is missing from the schema | `add-resolver` used to default `--namespace` to `b2c`, a folder FastStore never loads. | Move both into `src/graphql/thirdParty/` (CLI ≥6.0 defaults there, or to the operation's own `meta.json` namespace). |
| `SeRequestToBuy` always shows "Something went wrong"; server logs `seSubmitOrganizationRequest: no VTEX app key/token configured` or `Master Data returned 4xx` | Missing `FS_DISCOVERY_APP_KEY`/`FS_DISCOVERY_APP_TOKEN`, or the Master Data entity/schema doesn't exist or doesn't accept the fields. | Set the env vars (WebOps Settings / `vtex.env`), and create the entity + schema described in `packages/resolvers/README.md#organizationrequest-b2b`. |
| `add-resolver` prints `⚠ src/fragments/ClientManyProducts.ts already exists — not touched. Merge these selections into its ClientManyProducts fragment by hand` | The project (or another component, or the Buyer Portal kit itself) already extends FastStore's `ClientManyProducts` query, and FastStore allows one file per fragment name. | Paste the printed `node { … }` selections into the existing fragment's `node` block, keeping a single `fragment ClientManyProducts`. Without them, `SeProductGalleryB2B` cards show no prices or "View options". |
| Codegen/build fails with `Cannot query field "seSkus" on type "StoreProduct"` | `SeCheckStockAndPricing`, `SePurchaseLists` or `SeProductGalleryB2B` was added without the `b2bProductFields` operation, whose typeDef declares that field. | `se-components add-resolver b2bProductFields` (each of those components lists it in its README entry). |
| `SeDashboards` low-stock tile, or `SeRecentOrdersSpendOverview`'s chart, stays empty; server logs `…/_v/low-stock returned 404` (or `…/_v/spend-overview`) | Those two read custom IO apps that exist on the Buyer Portal demo accounts, not standard VTEX APIs. | Install the apps on the account, or point `lowStockUrl` / `spendOverviewUrl` in the generated resolver file at an equivalent endpoint. Without them the tile shows "—" and the chart is hidden — the rest still works. |
| `SeCheckStockAndPricing` shows "In Stock" with "—" as the available quantity | The cart simulation didn't include `stockBalance` (it isn't part of Checkout's published response schema), so only the `available` / `withoutStock` flag is known. | Expected on accounts whose simulation omits it. To show counts, set `availabilityUrl` to the kit's `/_v/availability` app (same response shape) if the account has it. |
| `SeCheckStockAndPricing` marks every row "Unavailable" | The session has no `country` yet, so no simulation can run. | Add `SeAddressSelector` above it (it sets the session's address on first load), or make sure the store's session has a default country. |
| `SeCheckStockAndPricing`'s or `SeAddToPurchaseList`'s "Add to a purchase list" drawer says "Something went wrong" / `Cannot query field "sePurchaseLists"` | `SeCheckStockAndPricing` was added (which copies `SeAddToPurchaseList`'s picker next to it) without the `purchaseLists` operation. | `se-components add-resolver purchaseLists`, plus the `PL` entity and app key/token from `packages/resolvers/README.md#purchaselists`. |
| `add SeAddToPurchaseList` warns `SeAddToPurchaseListLists is also defined in src/…/SeAddToPurchaseList/useAddToPurchaseList.ts` | `SeCheckStockAndPricing` was added with a `--source-dir` under a different parent folder, so its sibling copy of `SeAddToPurchaseList` isn't where `add SeAddToPurchaseList` put its own. | Keep one copy: delete the new folder and point `src/components/index.tsx` at the existing one (or re-add both under the same parent). Don't delete the copy `SeCheckStockAndPricing` imports. |
| `SePurchaseLists` shows no lists; server logs `purchaseLists: no VTEX app key/token configured` or `Master Data … returned 4xx` | Missing `FS_DISCOVERY_APP_KEY`/`FS_DISCOVERY_APP_TOKEN`, or the `PL` entity/fields don't exist or aren't searchable. | Set the env vars, and create the entity as described in `packages/resolvers/README.md#purchaselists`. |
| `faststore build` (or the WebOps build) fails with `TS2802: Type 'Set<string>' can only be iterated through when using the '--downlevelIteration' flag or with a '--target' of 'es2015' or higher`, pointing into a copied component (e.g. `SeAvailabilityBanner/availabilityBannerUtils.ts`); `faststore dev` works fine | FastStore type-checks the project's `src/` with an ES5 target, and only on build. Spreading a `Set`/`Map` (`[...new Set(x)]`, `[...map.values()]`) compiles in this repo and in dev mode, so nothing catches it before WebOps. | Fixed in `@se-faststore/components` ≥0.14.0 (`Array.from(...)` instead). On an older copy, delete the copied component folder and re-run `se-components add <Component>` after upgrading, or change the spread to `Array.from(...)` by hand. A CMS section whose code isn't in the deployed build renders nothing, with no error. |
| Set composes successfully (mutation succeeds) but doesn't appear in the native minicart | The mutation calls Checkout directly rather than through FastStore's own cart-validation flow, so the client-side cart store isn't automatically told about it. | Expected today — the confirmation modal + "Checkout" link is the intended UX (see `SeAssemblySet`'s own doc comment), not the minicart. If you need it to also appear in the minicart, that requires triggering FastStore's own cart revalidation after the mutation — not implemented; flag it if you need it. |

## Verification checklist

- [ ] `yarn dev` boots with no `GraphQLError` and no Sass errors
- [ ] `find node_modules -path "*/@faststore/ui/package.json"` shows exactly one version
- [ ] After adding the section and loading the PDP once, `.faststore/@generated/persisted-documents.json` (or your project's equivalent codegen output) contains both `SeAssemblySetQuery` and `SeAddComposedSet`
- [ ] `POST /api/graphql` introspection includes `StoreProduct.assemblyOptions` and `Mutation.seAddComposedSet`
- [ ] The section renders on the PDP after scrolling to it
- [ ] Selecting items and clicking "Add to cart" shows the confirmation modal with the correct line items and total
- [ ] `yarn build` completes without errors
