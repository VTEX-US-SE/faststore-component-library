import type { Meta, StoryObj } from '@storybook/react-vite'
import { SeAssemblySet } from '@se-faststore/ui'

// NOTE: this component reads its data via useQuery_unstable and composes the set via
// useLazyQuery_unstable (both from @faststore/core/experimental), mocked here with fixture
// data (see .storybook/mocks/faststore-core-experimental.ts) — the real GraphQL round trip
// (server-side `assemblyOptions` field resolver + `seAddComposedSet` mutation) hasn't been
// verified end-to-end in isolation, only inside a real FastStore project.

const meta: Meta<typeof SeAssemblySet> = {
  title: 'Components/SeAssemblySet',
  component: SeAssemblySet,
}

export default meta

type Story = StoryObj<typeof SeAssemblySet>

export const Default: Story = {
  args: {
    skuId: 'storybook-parent-sku',
    hint: 'Pick {min} to {max} items ({selected} selected)',
    completeHint: "You're all set!",
    ctaLabel: 'Add to cart',
  },
}

/** Every fixed string translated through `labels` (any field left out stays in English). */
export const TranslatedLabels: Story = {
  args: {
    skuId: 'storybook-parent-sku',
    hint: 'Elige de {min} a {max} ({selected} elegidos)',
    completeHint: '¡Listo!',
    ctaLabel: 'Agregar al carrito',
    labels: {
      subtitle: 'Arma tu {name}',
      summaryTitle: 'Resumen',
      total: 'Total',
      setsQuantity: 'Cantidad de kits',
      fewerSets: 'Menos kits',
      moreSets: 'Más kits',
      adding: 'Agregando…',
      error: 'Algo salió mal. Intenta de nuevo.',
      outOfStock: 'Agotado',
      removeOne: 'Quitar un {name}',
      addOne: 'Agregar un {name}',
      progress: '{selected} de {max} elegidos',
      modalTitle: 'Agregado al carrito',
      close: 'Cerrar',
      cartTotal: 'Total del carrito',
      keepCustomizing: 'Seguir armando',
      checkout: 'Ir a pagar',
    },
  },
}
