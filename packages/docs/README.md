# @se-faststore/docs

Monorepo Storybook. Documents which components exist in `@se-faststore/components` and
`@se-faststore/ui` — it doesn't replace the code as the source of truth, it just makes it
browsable.

Stories live in `stories/`, one `*.stories.tsx` per component in `packages/ui/src/`.

```bash
pnpm install
pnpm build    # required at least once — the dev server resolves @se-faststore/ui via its dist
pnpm --filter @se-faststore/docs dev
```
