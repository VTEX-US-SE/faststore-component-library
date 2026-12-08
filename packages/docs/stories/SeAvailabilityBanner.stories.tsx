import type { Meta, StoryObj } from '@storybook/react-vite'
import { SeAvailabilityBanner } from '@se-faststore/ui'
import { MobileOverlayTextPosition, OverlayTextPos, TextAlignment, TextPosition } from '@se-faststore/components'

// Storybook mocks the cart simulation: SKU ids starting with "oos" are out of stock, any other id
// is available. Edit `skuIds` in the controls to flip between the main and the fallback image.
const MAIN_IMAGE = { src: 'https://placehold.co/1440x464/0b5394/ffffff?text=Main+image', alt: 'Campaign banner' }
const FALLBACK_IMAGE = { src: 'https://placehold.co/1440x464/999999/ffffff?text=Fallback+image', alt: 'Fallback banner' }

const meta: Meta<typeof SeAvailabilityBanner> = {
  title: 'Components/SeAvailabilityBanner',
  component: SeAvailabilityBanner,
  args: {
    isFullModeStyle: true,
    textPosition: TextPosition.LEFT,
    overlayTextPos: OverlayTextPos.LEFT,
    textAlignment: TextAlignment.LEFT,
    textMode: 'html',
    mobileOverlayTextPos: MobileOverlayTextPosition.BOTTOM,
    title: 'Nueva colección',
    subtitle: 'Imagen según disponibilidad de los SKUs',
    image: MAIN_IMAGE,
    fallbackImage: FALLBACK_IMAGE,
    link: { show: true, text: 'Ver más', url: '#', linkTargetBlank: false },
  },
}

export default meta

type Story = StoryObj<typeof SeAvailabilityBanner>

/** One of the SKUs is available, so the main image stays. */
export const SomeAvailable: Story = {
  args: { skuIds: 'oos-1, 2001, oos-2' },
}

/** None of the SKUs is available: the fallback image shows. */
export const NoneAvailable: Story = {
  args: { skuIds: 'oos-1, oos-2' },
}

/** Image-only mode (no CTA): the whole fallback image is the link. */
export const NoneAvailableImageOnly: Story = {
  args: {
    skuIds: 'oos-1',
    link: { show: false, text: '', url: '#', linkTargetBlank: false },
  },
}

/** No SKUs configured: nothing to check, the main image shows. */
export const NoSkus: Story = {
  args: { skuIds: '' },
}
