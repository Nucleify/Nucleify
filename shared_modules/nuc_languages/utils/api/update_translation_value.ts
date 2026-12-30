import { apiHandle } from '@shared_modules'

import { TRANSLATIONS_URL } from './constants'

export async function updateTranslationValue(
  id: number,
  value: string,
  onSuccess?: () => void | Promise<void>
): Promise<void> {
  await apiHandle({
    url: TRANSLATIONS_URL,
    method: 'PUT',
    id,
    data: { value },
    onSuccess: async () => {
      await onSuccess?.()
    },
  })
}
