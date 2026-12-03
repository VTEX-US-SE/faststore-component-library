import { isInStock } from '@se-faststore/components'
import type { AssemblyItem, QuantityChangeHandler } from '@se-faststore/components'
import { SeAssemblySetStepper } from './SeAssemblySetStepper'
import styles from './SeAssemblySet.module.scss'
import { DEFAULT_SE_ASSEMBLY_SET_LABELS, fillLabel, type SeAssemblySetLabels } from './labels'

export interface SeAssemblySetItemCardProps {
  item: AssemblyItem
  quantity: number
  groupRemaining: number
  labels?: Required<SeAssemblySetLabels>
  onChange: QuantityChangeHandler
}

/** One child product of a group, with its own min/max-clamped stepper. */
export function SeAssemblySetItemCard({
  item,
  quantity,
  groupRemaining,
  labels = DEFAULT_SE_ASSEMBLY_SET_LABELS,
  onChange,
}: SeAssemblySetItemCardProps) {
  const { product } = item

  if (!product) {
    return null
  }

  const image = product.image?.[0]
  const outOfStock = !isInStock(item)

  return (
    <li className={styles.itemCard}>
      {image && (
        <img className={styles.itemCard__image} src={image.url} alt={image.alternateName ?? product.name} loading="lazy" />
      )}
      <p className={styles.itemCard__name}>{product.name}</p>

      {outOfStock ? (
        <p className={styles.itemCard__outOfStock}>{labels.outOfStock}</p>
      ) : (
        <SeAssemblySetStepper
          value={quantity}
          announce
          canDecrease={quantity > item.minQuantity}
          canIncrease={quantity < item.maxQuantity && groupRemaining > 0}
          decreaseLabel={fillLabel(labels.removeOne, { name: product.name })}
          increaseLabel={fillLabel(labels.addOne, { name: product.name })}
          onDecrease={() => onChange(item.skuId, quantity - 1)}
          onIncrease={() => onChange(item.skuId, quantity + 1)}
        />
      )}
    </li>
  )
}
