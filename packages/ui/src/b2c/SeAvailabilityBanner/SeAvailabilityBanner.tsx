import { useAvailabilityBanner } from '@se-faststore/components'
import { SeBanner, type SeBannerProps } from '../SeBanner/SeBanner'

export type SeAvailabilityBannerProps = SeBannerProps & {
  /** Comma-separated SKU ids to check (`"123, 456"`). The fallback shows only if NONE is available. */
  skuIds: string
  /** Seller every SKU is simulated with. Defaults to the main seller, `"1"`. */
  sellerId?: string
  /** Shown instead of `image` when none of the SKUs is available. */
  fallbackImage?: SeBannerProps['image']
  /**
   * Shown instead of `uploadMobileImage` on mobile when none of the SKUs is available. Without
   * it, mobile shows `fallbackImage` too (never the main mobile image of an unavailable product).
   */
  fallbackMobileImage?: SeBannerProps['image']
}

/**
 * `SeBanner` whose image depends on stock: checks `skuIds` with one cart simulation at the
 * shopper's location and, when none of them is available, renders `fallbackImage` (and
 * `fallbackMobileImage`) instead. Everything else (text, CTA, layout) is plain `SeBanner`.
 *
 * Renders the main image until the check answers -- and keeps it if the check fails -- so it
 * never hides a campaign because of a transient error.
 */
export function SeAvailabilityBanner({
  skuIds,
  sellerId,
  fallbackImage,
  fallbackMobileImage,
  image,
  uploadMobileImage,
  ...bannerProps
}: SeAvailabilityBannerProps) {
  const { status, showFallback } = useAvailabilityBanner({ skuIds, sellerId })
  const useFallback = showFallback && Boolean(fallbackImage?.src)

  return (
    <div data-se-availability-banner={status} data-se-availability-banner-fallback={useFallback || undefined}>
      <SeBanner
        {...bannerProps}
        image={useFallback ? (fallbackImage as SeBannerProps['image']) : image}
        uploadMobileImage={
          useFallback ? (fallbackMobileImage?.src ? fallbackMobileImage : undefined) : uploadMobileImage
        }
      />
    </div>
  )
}
