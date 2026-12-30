import { apiRequest } from '@shared_modules'

import { unwrapApiBody } from '../translation_api'

export async function requestTranslation<T>(
  url: string
): Promise<T | undefined> {
  try {
    return unwrapApiBody<T>(await apiRequest(url))
  } catch {
    return undefined
  }
}
