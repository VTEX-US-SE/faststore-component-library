/**
 * Every visible or announced string in the set builder. All optional: anything left out falls back
 * to the English default below, so a store only overrides what it translates. `{name}`, `{selected}`,
 * `{max}` are replaced where noted.
 */
export interface SeAssemblySetLabels {
  /** Under the product name. `{name}` = product name. */
  subtitle?: string
  summaryTitle?: string
  total?: string
  setsQuantity?: string
  fewerSets?: string
  moreSets?: string
  /** Button text while the set is being added. */
  adding?: string
  error?: string
  outOfStock?: string
  /** `{name}` = item name. */
  removeOne?: string
  /** `{name}` = item name. */
  addOne?: string
  /** Progress bar label. `{selected}`, `{max}`. */
  progress?: string
  modalTitle?: string
  close?: string
  cartTotal?: string
  keepCustomizing?: string
  checkout?: string
}

export const DEFAULT_SE_ASSEMBLY_SET_LABELS: Required<SeAssemblySetLabels> = {
  subtitle: 'Customize your {name}',
  summaryTitle: 'Customization Details',
  total: 'Total',
  setsQuantity: 'Quantity of Customized Sets',
  fewerSets: 'Fewer sets',
  moreSets: 'More sets',
  adding: 'Adding…',
  error: 'Something went wrong. Please try again.',
  outOfStock: 'Out of Stock',
  removeOne: 'Remove one {name}',
  addOne: 'Add one {name}',
  progress: '{selected} of {max} selected',
  modalTitle: 'Added to cart',
  close: 'Close',
  cartTotal: 'Cart total',
  keepCustomizing: 'Keep customizing',
  checkout: 'Checkout',
}

/** Merges CMS-provided labels over the defaults. Empty strings count as "not set" (the CMS sends them). */
export const resolveSeAssemblySetLabels = (labels?: SeAssemblySetLabels): Required<SeAssemblySetLabels> => {
  const resolved = { ...DEFAULT_SE_ASSEMBLY_SET_LABELS }
  for (const [key, value] of Object.entries(labels ?? {})) {
    if (typeof value === 'string' && value.trim() !== '') {
      resolved[key as keyof SeAssemblySetLabels] = value
    }
  }
  return resolved
}

export const fillLabel = (text: string, vars: Record<string, string | number | undefined>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => (vars[key] === undefined ? match : String(vars[key])))
