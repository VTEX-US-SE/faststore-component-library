---
'@se-faststore/ui': patch
---

`SeHeader` no longer renders an empty search box when `search` has no placeholder, action or
categories (and no `onSearch` is passed), and skips its whole main row when it has no logo, search
or account. Matches the documented "every block renders only if its props are given" — a
topbar-only `SeHeader` can now sit above FastStore's native Navbar without a duplicate search bar.
