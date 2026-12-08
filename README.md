# faststore-component-library

Reusable **FastStore v4** sections maintained by VTEX's Solutions Engineering
team and published on npm under [`@se-faststore`](https://www.npmjs.com/org/se-faststore).
Each component ships with its CMS schema, and the ones that need their own GraphQL operation
ship with the server resolver too, installed into your store by a small CLI.

[![@se-faststore/ui](https://img.shields.io/npm/v/@se-faststore/ui?label=%40se-faststore%2Fui)](https://www.npmjs.com/package/@se-faststore/ui)
[![@se-faststore/components](https://img.shields.io/npm/v/@se-faststore/components?label=%40se-faststore%2Fcomponents)](https://www.npmjs.com/package/@se-faststore/components)
[![@se-faststore/resolvers](https://img.shields.io/npm/v/@se-faststore/resolvers?label=%40se-faststore%2Fresolvers)](https://www.npmjs.com/package/@se-faststore/resolvers)
[![@se-faststore/cli](https://img.shields.io/npm/v/@se-faststore/cli?label=%40se-faststore%2Fcli)](https://www.npmjs.com/package/@se-faststore/cli)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> [!WARNING]
> **No official support.** Built for demos and proofs of concept. It is not a VTEX product, is
> not covered by VTEX support or any SLA, and can change or break between versions without
> notice. Use it at your own risk.

## Quick start

Starting from a FastStore v4 store (for example one created from
[`vtex-sites/starter.store`](https://github.com/vtex-sites/starter.store)) that already runs with
`yarn dev`.

### Before you start

| | Version |
|---|---|
| `@faststore/core` | `^4.4.0` (FastStore v4) |
| Node.js (in the store) | What your `@faststore/core` requires: `>=20.9.0` for 4.11 |
| React | `>=18` |
| VTEX CLI (`vtex`) | With the `content` commands, to upload the CMS schema |

### 1. Install

The packages are public: no token and no `.npmrc` needed, locally or in WebOps.

```bash
yarn add @se-faststore/ui @se-faststore/components @se-faststore/resolvers
```

```bash
yarn add -D @se-faststore/cli
```

### 2. Let Next.js transpile the library

The packages ship untranspiled ESM with `.module.scss` imports, and `@faststore/core` ships raw
TypeScript for `/api` and `/experimental`. Add them to `experimental.transpilePackages` in
`discovery.config.js` (FastStore passes this to Next.js's own `transpilePackages`):

```js
module.exports = {
  // ...
  experimental: {
    // ...
    transpilePackages: ['@faststore/core', '@se-faststore/components', '@se-faststore/ui'],
  },
}
```

### 3. Add a section

```bash
npx se-components add SeBanner
```

This does two things, and the rest of the steps depend on them:

- copies the CMS schema to `cms/faststore/components/cms_component__SeBanner.jsonc`
- registers the section in `src/components/index.tsx` (FastStore reads custom sections from
  that file's default export; it must be `.tsx`, not `.ts`):

  ```tsx
  import { SeBanner } from '@se-faststore/ui/b2c'

  export default {
    SeBanner,
  }
  ```

For components with their own GraphQL, also run `add-resolver` for each operation the
[catalog](#component-catalog) lists, for example:

```bash
npx se-components add SeAssemblySet
```

```bash
npx se-components add-resolver assemblySet
```

### 4. Generate and upload the CMS schema

FastStore only reads CMS schemas from your project's `cms/faststore/` folder, never from
`node_modules`, which is why step 3 copies them.

```bash
vtex content generate-schema cms/faststore/components cms/faststore/pages -o cms/faststore/schema.json
```

```bash
vtex whoami   # must be the account in discovery.config.js (api.storeId)
```

```bash
vtex content upload-schema cms/faststore/schema.json
```

Use `vtex content`, not the legacy `faststore cms-sync`.

### 5. Use it in the CMS

In **Admin → Storefront → Content**, open a page, add the section (`SE Banner`), fill it in and
publish. Restart `yarn dev` if it was running when you added a GraphQL operation.

Start with a component without GraphQL such as `SeBanner`: if it renders, the library is wired
up correctly, and any later problem is specific to the component you added next.

The full walk-through, with the catalog prerequisites of `SeAssemblySet` and a verification
checklist, is in [`IMPLEMENTATION.md`](IMPLEMENTATION.md).

## Packages

| Package | What it contains | Install as |
|---|---|---|
| [`@se-faststore/ui`](packages/ui/README.md) | The sections: React components, CSS Modules, CMS schemas (`.schema.jsonc`) | dependency |
| [`@se-faststore/components`](packages/components/README.md) | Logic, hooks and accessibility for those sections, no styles. Pulled in by `ui` | dependency |
| [`@se-faststore/resolvers`](packages/resolvers/README.md) | Server-side GraphQL typeDefs, resolvers and client operations for custom data | dependency |
| [`@se-faststore/cli`](packages/cli/README.md) | `se-components add` / `add-resolver`: copies schemas, sources and resolvers into your store | devDependency |

Import components from `@se-faststore/ui/b2c` (the root entry point, `@se-faststore/ui`, exports
the same set).

## Two ways a component is installed

`se-components add` picks the mode on its own; you never choose it.

| Mode | Used for | What ends up in your store |
|---|---|---|
| **npm import** | Components with no GraphQL of their own | The CMS schema, plus an `import … from '@se-faststore/ui/<segment>'` in `src/components/index.tsx`. The code stays in `node_modules` and updates with `yarn upgrade`. |
| **Source copy** | Components that call their own GraphQL operation, or that need the store's own `@faststore/core` at runtime | The CMS schema, plus the component's full source in `src/components/sections/<Name>/` with its query text inlined, registered from that local copy. |

The second mode exists because FastStore's GraphQL codegen only sees a `gql(...)` call whose
query is literal text inside your own `src/`. Importing such a component from `node_modules`
compiles and renders, but its query is never registered, so it never loads data and shows no
error. **Never import a source-copy component from the package by hand.** The reasoning is in
[`packages/resolvers/README.md`](packages/resolvers/README.md#read-this-first-two-ways-a-component-reaches-this-package).

`add-resolver <operation>` is the server half: it copies the typeDef and scaffolds the resolver
into `src/graphql/vtex/` and/or `src/graphql/thirdParty/` (the only two folders FastStore loads),
filling `storeId`/`environment` from `discovery.config.js` and leaving any other setting as a
commented TODO. See [`packages/cli/README.md`](packages/cli/README.md).

## Component catalog

Props, CMS fields and behavior of each component are in
[`packages/ui/README.md`](packages/ui/README.md); stories in the Storybook (`packages/docs`).

All from `@se-faststore/ui/b2c`.

| Component | Install mode | `add-resolver` | Notes |
|---|---|---|---|
| `SeBanner` | npm import | — | Hero/banner, image or text + CTA |
| `SeBannerCarousel` | npm import | — | Auto-playing banner carousel |
| `SeCardsCarousel` | npm import | — | Row of promo cards |
| `SeEditorialSplit` | npm import | — | Image + text split section |
| `SeFooter` | npm import | — | Store footer |
| `SeGridContent` | npm import | — | Content grid |
| `SeHeader` | npm import | — | Static header (topbar, logo, search, account) |
| `SeHeroSection` | npm import | — | Hero section |
| `SeImageTiles` | npm import | — | Image tiles with captions |
| `SeLearnMoreSection` | npm import | — | Learn-more section |
| `SeMegaMenu` | npm import | — | Mega menu + mobile drawer |
| `SeProductCardWithButton` | npm import | — | Product card with buy button |
| `SeProductImageGrid` | npm import | — | Product image grid |
| `SeProductReviews` | npm import | — | Reviews (presentation only) |
| `SeValuePropCards` | npm import | — | Value-proposition cards |
| `SeVideoHero` | npm import | — | Background video hero (file, Vimeo, YouTube) |
| `SeAssemblySet` | source copy | `assemblySet` | Needs an assembly option on the SKU in the Catalog |
| `SeAvailabilityBanner` | source copy | `skuAvailability` | Copies `SeBanner` next to it |
| `SeProductListing` | source copy | — | Wraps the native product gallery; not exported from the package |

## Using a component in your own code

An npm-import component is a regular React component with typed props (`<Name>Props` is
exported next to it), so you can wrap it in your own section instead of registering it directly:

```tsx
// src/components/sections/HomeHero.tsx
import { SeBanner, type SeBannerProps } from '@se-faststore/ui/b2c'

export function HomeHero(props: SeBannerProps) {
  return (
    <div className="home-hero">
      <SeBanner {...props} />
    </div>
  )
}
```

The CMS only offers a section that is registered in `src/components/index.tsx` and whose schema
is in `cms/faststore/components/`; if you register a wrapper like this one under its own name,
copy the schema and change its `$componentKey` to match. A source-copy
component is used from its local copy (`./sections/<Name>/<Name>`), never from the package.

## Upgrading

- **npm-import components** update with the package: `yarn upgrade @se-faststore/ui`.
- **Source-copy components** do not: `add` never overwrites files that exist. To take a newer
  version, delete `src/components/sections/<Name>/`, run `se-components add <Name>` again and
  re-apply any local edits. Re-run `add-resolver` when the resolvers changelog says an operation
  changed.
- **CMS schemas**: `se-components add <Name> --force` overwrites the copied schema; then
  generate and upload it again (step 4).
- Each package has its own `CHANGELOG.md` and follows semver; versions are `0.x`, so a minor
  bump can be breaking.
- Coming from the old `@vtex-us-se/*` packages on GitHub Packages? Follow
  [Migrating an existing project](IMPLEMENTATION.md#migrating-an-existing-project-from-vtex-us-se).

## Troubleshooting

[`IMPLEMENTATION.md`](IMPLEMENTATION.md#troubleshooting) has a table of every known failure with
its exact error text. The most common ones:

| Symptom | Usual cause |
|---|---|
| `Module parse failed: Unexpected token` in `node_modules/@faststore/core` or `@se-faststore/*` | Missing `transpilePackages` ([step 2](#2-let-nextjs-transpile-the-library)) |
| Section added in the CMS but nothing renders, no error | `src/components/index.ts` instead of `.tsx`, or a source-copy component imported from the package |
| Component shows its empty state forever | Same: its GraphQL operation was never registered by codegen |
| `Cannot query field "se…"` at codegen or build time | `add-resolver` was not run for an operation the component needs |
| `X defined in resolvers, but not in schema` | The typeDef is in a folder FastStore doesn't load (anything but `src/graphql/vtex/` or `thirdParty/`); upgrade the CLI and run `add-resolver` again |
| Section missing from the CMS section list | Schema not generated/uploaded again after `add`, or uploaded to another account |

## Current status

- **19 B2C components**, listed in the [catalog](#component-catalog), and the 2 GraphQL operations
  they use (`assemblySet`, `skuAvailability`).
- The packages also contain B2B components (a port of
  [`faststore-b2b-buyer-portal-kit`](https://github.com/VTEX-US-SE/faststore-b2b-buyer-portal-kit))
  and their operations. They haven't been validated end to end in a real store yet, so they are
  not documented here and are not ready to use.
- Not ported yet: four B2C candidates that need their own GraphQL (`SkuAccordion`, `ClusterMenu`,
  `DoctorsHeader`, `ProductSpecifications`).
- Known limitations: rich-text/markdown (`textMode`) isn't implemented; a set added by
  `SeAssemblySet` doesn't appear in the native minicart (it goes straight to Checkout).

What changed in each release is in each package's `CHANGELOG.md`.

## Contributing

Before adding or changing a component, read [`CLAUDE.md`](CLAUDE.md): the process to follow,
especially for a component with its own GraphQL operation, so it works in a real store and not
only in this repo's build and Storybook.

### Repository layout

pnpm workspaces + Turborepo:

```
packages/
├── components/   logic, hooks, accessibility — no styles        (src/b2c, src/b2b)
├── ui/           presentation + CMS schema next to each component (src/b2c, src/b2b)
├── resolvers/    GraphQL typeDefs, resolvers, client operations — by operation, not component
├── cli/          se-components add / add-resolver
├── docs/         Storybook
└── config/       shared tsconfig, ESLint, Prettier
```

- Logic and styles are split so the same behavior can be reused with a different look.
- Each component in `ui` keeps its CMS schema next to it, so both change together:

  ```
  packages/ui/src/<segment>/<ComponentName>/
  ├── <ComponentName>.tsx
  ├── <ComponentName>.module.scss
  └── <ComponentName>.schema.jsonc
  ```

- B2C and B2B are folders within each package, exposed as separate entry points, not separate
  packages.

### Development

```bash
pnpm install
```

```bash
pnpm build    # turbo run build
```

```bash
pnpm dev      # Storybook and watchers
```

```bash
pnpm lint && pnpm test
```

### Releases

- `.github/workflows/ci.yml` runs build, lint and test on every PR and on `main`; it must pass
  before merging.
- Every publishable change carries a changeset, **applied in the same PR**: `pnpm changeset`,
  then `pnpm changeset version`, and commit the bumped `package.json`/`CHANGELOG.md` (CI fails a
  PR that leaves a pending `.changeset/*.md`). On push to `main`,
  `.github/workflows/release.yml` only publishes the versions not on npm yet, with **trusted publishing**
  (OIDC, no stored token, provenance attached). A new package must be published once by hand
  before its Trusted Publisher can be set up on npmjs.com, and renaming `release.yml` breaks
  publishing until those settings are updated.
- Versions published before the move to npm live on GitHub Packages as `@vtex-us-se/*` and no
  longer get updates.

Internal tracking: Rocketlane 1442908, "SE Co-pilot — 90 Day Plan", phase P6.

## License

[MIT](LICENSE) © VTEX
