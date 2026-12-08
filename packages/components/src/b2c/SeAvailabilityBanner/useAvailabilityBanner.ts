import { useMemo } from 'react'
import { gql } from '@faststore/core/api'
import { useQuery_unstable, useSession_unstable } from '@faststore/core/experimental'
import { SE_AVAILABILITY_BANNER_QUERY } from '@se-faststore/resolvers/b2b'
import { noneAvailable, parseSkuList, type SkuAvailabilityResult } from './availabilityBannerUtils'

const AVAILABILITY_BANNER_QUERY = gql(SE_AVAILABILITY_BANNER_QUERY)

type AvailabilityBannerData = { seSkuAvailability?: SkuAvailabilityResult[] | null }
type AvailabilityBannerVariables = {
  items: Array<{ id: string; seller: string }>
  country: string
  postalCode?: string | null
}

export type AvailabilityBannerStatus =
  /** No SKUs configured, or no country in the session yet: nothing to check. */
  | 'idle'
  | 'loading'
  /** At least one SKU is available. */
  | 'available'
  /** None of the SKUs is available. */
  | 'unavailable'
  /** The simulation couldn't be run (the resolver answered null, or the request failed). */
  | 'error'

export interface UseAvailabilityBannerOptions {
  /** Comma-separated SKU ids, as typed in the CMS (`"123, 456"`). */
  skuIds?: string
  /** Seller every SKU is simulated with. Defaults to the main seller, `"1"`. */
  sellerId?: string
}

/**
 * Decides whether a banner should swap to its fallback image: runs one cart simulation (the
 * `seSkuAvailability` resolver -- no item is added to any cart) for every SKU in `skuIds`, at
 * the shopper's session country/postal code, and reports `showFallback` only when NONE of them
 * is available.
 *
 * `pending` is true while the simulation hasn't answered yet (and during SSR), so a banner can
 * hold its image back instead of flashing the main one and then swapping to the fallback.
 * Fails open: with no SKUs, or when the simulation errors, `showFallback` is false and
 * `pending` is false, so a transient checkout error never hides a campaign.
 */
export function useAvailabilityBanner({ skuIds, sellerId = '1' }: UseAvailabilityBannerOptions) {
  const session = useSession_unstable() as { country?: string; postalCode?: string | null }
  const country = session?.country ?? ''
  const postalCode = session?.postalCode ?? null

  const ids = useMemo(() => parseSkuList(skuIds), [skuIds])
  const variables = useMemo<AvailabilityBannerVariables>(
    () => ({
      items: ids.map((id) => ({ id, seller: sellerId || '1' })),
      country,
      ...(postalCode ? { postalCode } : {}),
    }),
    [ids, sellerId, country, postalCode],
  )

  const skip = ids.length === 0 || !country
  const { data, error } = useQuery_unstable<AvailabilityBannerData, AvailabilityBannerVariables>(
    AVAILABILITY_BANNER_QUERY,
    variables,
    { doNotRun: skip },
  )

  const status: AvailabilityBannerStatus = useMemo(() => {
    if (skip) return 'idle'
    if (error) return 'error'
    // Undefined until SWR's first answer (and always during SSR, where it doesn't fetch).
    if (data === undefined) return 'loading'
    const results = data.seSkuAvailability
    if (!results) return 'error'
    return noneAvailable(ids, results) ? 'unavailable' : 'available'
  }, [skip, error, data, ids])

  return {
    status,
    pending: status === 'loading',
    showFallback: status === 'unavailable',
    skuIds: ids,
  }
}
