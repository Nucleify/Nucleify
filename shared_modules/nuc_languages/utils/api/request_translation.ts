import { unwrapApiBody } from '../translation_api'

import { apiRequest } from '../../../nuc_api/utils/api_request'

export async function requestTranslation<T>(
  url: string
): Promise<T | undefined> {
  try {
    return unwrapApiBody<T>(await apiRequest(url))
  } catch {
    return undefined
  }
}
