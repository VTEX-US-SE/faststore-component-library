# Implementation guide: using this library in a FastStore v4 project

Step-by-step for a new project, plus troubleshooting for issues found integrating
`SeAssemblySet` into a real store. If you hit an error not listed here, check
`packages/resolvers/README.md` and `packages/cli/README.md` first — they cover the
architecture; this file covers the setup flow and known failure modes.

## 1. Prerequisites

- A VTEX account with a product catalog
- Node 18+, Yarn (the official `vtex-sites/starter.store` template uses Yarn)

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

### Migrating a project from `@vtex-us-se` (GitHub Packages)

Versions before the move were published as `@vtex-us-se/*` on GitHub Packages, which needed a
token. To move an existing project:

1. Delete the two `@vtex-us-se` / `npm.pkg.github.com` lines from `.npmrc` (and the file, if
   nothing else is in it), and drop `GITHUB_TOKEN` from the build environment if nothing else
   uses it.
2. Swap the dependencies: `yarn remove @vtex-us-se/components @vtex-us-se/ui
   @vtex-us-se/resolvers @vtex-us-se/cli`, then the `yarn add` lines above.
3. Rewrite the scope everywhere else it appears — files `se-components add`/`add-resolver`
   generated import `@vtex-us-se/resolvers/...`, and `discovery.config.js`'s `transpilePackages`
   lists the package names:

   ```bash
   grep -rl "@vtex-us-se/" src discovery.config.js | xargs sed -i '' 's#@vtex-us-se/#@se-faststore/#g'
   ```

   (`sed -i` without the `''` on Linux.) Then `grep -rn "vtex-us-se" .  --exclude-dir=node_modules`
   should return nothing.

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

## Troubleshooting

| Error / symptom | Cause | Fix |
|---|---|---|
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
| Set composes successfully (mutation succeeds) but doesn't appear in the native minicart | The mutation calls Checkout directly rather than through FastStore's own cart-validation flow, so the client-side cart store isn't automatically told about it. | Expected today — the confirmation modal + "Checkout" link is the intended UX (see `SeAssemblySet`'s own doc comment), not the minicart. If you need it to also appear in the minicart, that requires triggering FastStore's own cart revalidation after the mutation — not implemented; flag it if you need it. |

## Verification checklist

- [ ] `yarn dev` boots with no `GraphQLError` and no Sass errors
- [ ] `find node_modules -path "*/@faststore/ui/package.json"` shows exactly one version
- [ ] After adding the section and loading the PDP once, `.faststore/@generated/persisted-documents.json` (or your project's equivalent codegen output) contains both `SeAssemblySetQuery` and `SeAddComposedSet`
- [ ] `POST /api/graphql` introspection includes `StoreProduct.assemblyOptions` and `Mutation.seAddComposedSet`
- [ ] The section renders on the PDP after scrolling to it
- [ ] Selecting items and clicking "Add to cart" shows the confirmation modal with the correct line items and total
- [ ] `yarn build` completes without errors
