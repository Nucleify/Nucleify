import type { NucTranslationObjectInterface } from '../../types/object/translation/interfaces'

export function mergeTranslationItems(
  prev: Record<number, string>,
  items: NucTranslationObjectInterface[]
): Record<number, string> {
  const next = { ...prev }
  for (const item of items) {
    if (item.id != null && !(item.id in next)) {
      next[item.id] = item.value ?? ''
    }
  }
  return next
}
