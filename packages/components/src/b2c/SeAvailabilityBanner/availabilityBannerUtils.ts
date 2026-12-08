/** VTEX Checkout's `availability` for an item the shopper can actually buy. */
export const AVAILABLE = 'available'

/**
 * SKU ids from the CMS's comma-separated field: trimmed, blanks dropped, duplicates removed
 * (order kept). `" 12, 34,,12 "` -> `["12", "34"]`.
 */
export function parseSkuList(value: string | undefined | null): string[] {
  if (!value) return []
  return [...new Set(value.split(',').map((id) => id.trim()).filter(Boolean))]
}

export type SkuAvailabilityResult = { id: string; availability?: string | null }

/**
 * Whether NONE of `skuIds` can be bought, per a cart simulation's results. A SKU missing from
 * the results (unknown id, rejected by the resolver's id check) counts as unavailable; one
 * `available` SKU is enough to keep the main image.
 */
export function noneAvailable(skuIds: string[], results: SkuAvailabilityResult[]): boolean {
  const byId = new Map(results.map((result) => [result.id, result.availability]))
  return skuIds.every((id) => byId.get(id) !== AVAILABLE)
}
