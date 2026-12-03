---
'@se-faststore/ui': minor
---

- `SeAssemblySet`: new optional `labels` prop and CMS field for every string that was hardcoded in English
  ("Customize your {name}", "Customization Details", "Quantity of Customized Sets", out-of-stock, the
  confirmation modal, and screen-reader labels). Anything left empty keeps the English default, so existing
  stores render the same.
- `SeGridContent`, `SeCardsCarousel`, `SeMegaMenu`: list keys now include the index, so cards or menu items
  that share a link or label no longer trigger React's duplicate-key warning (and can't be dropped or duplicated
  on re-render).
