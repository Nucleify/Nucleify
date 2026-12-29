import type { TranslationBatchItem } from '../../types/api/translation/core/interfaces'

export function collectChangedTranslations(
  editValues: Record<number, string>,
  originalValues: Record<number, string>
): TranslationBatchItem[] {
  return Object.entries(editValues).flatMap(([idStr, value]) => {
    const id = Number(idStr)
    if (!id || value === originalValues[id]) return []
    return [{ id, value }]
  })
}
