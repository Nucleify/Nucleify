import { TRANSLATIONS_URL } from './constants'
import { requestTranslation } from './request_translation'

import type { CategoryItem } from '../../types/api/translation/core/interfaces'

export async function getTranslationCategories(
  locale: string
): Promise<CategoryItem[]> {
  const list = await requestTranslation<CategoryItem[]>(
    `${TRANSLATIONS_URL}/categories/${locale}`
  )
  return Array.isArray(list) ? list : []
}
