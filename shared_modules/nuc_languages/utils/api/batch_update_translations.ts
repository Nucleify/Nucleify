import { TRANSLATIONS_URL } from './constants'

import { apiHandle } from '../../../nuc_api/utils/api_handle'
import type { TranslationBatchItem } from '../../types/api/translation/core/interfaces'

export async function batchUpdateTranslations(
  items: TranslationBatchItem[],
  onSuccess?: () => void | Promise<void>
): Promise<void> {
  await apiHandle({
    url: `${TRANSLATIONS_URL}/batch`,
    method: 'PUT',
    data: { items },
    onSuccess: async () => {
      await onSuccess?.()
    },
  })
}
