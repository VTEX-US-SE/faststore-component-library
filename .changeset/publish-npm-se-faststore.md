---
"@se-faststore/cli": major
"@se-faststore/ui": minor
"@se-faststore/components": minor
"@se-faststore/resolvers": minor
---

Move from GitHub Packages (`@vtex-us-se/*`, token required) to the public npm registry as
`@se-faststore/*`. Installing no longer needs a GitHub token or an `.npmrc`. Breaking for
existing projects: package names change, and the CLI now resolves and generates
`@se-faststore/*` imports. See "Migrating a project from `@vtex-us-se`" in `IMPLEMENTATION.md`.
Now licensed under MIT (copyright VTEX). No official support: see the README disclaimer.
