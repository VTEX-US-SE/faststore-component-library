import { useAvailabilityBanner } from '@se-faststore/components'
import { SeBanner, type SeBannerProps } from '../SeBanner/SeBanner'
import styles from './SeAvailabilityBanner.module.scss'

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
 * Shows no image until the check answers (text, CTA and layout render right away), so the
 * shopper never sees the main image flash before the fallback. If the check fails, it shows
 * the main image, so a transient error never hides a campaign.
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
    <div
      className={styles.availabilityBanner}
      data-se-availability-banner={status}
      data-se-availability-banner-fallback={useFallback || undefined}
    >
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
