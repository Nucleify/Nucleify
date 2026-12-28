import { requestTranslation } from './request_translation'
import { buildTranslationsPageUrl } from '../translation_api'

import type {
  PaginatedResponse,
  TranslationPageQuery,
} from '../../types/api/translation/core/interfaces'

export async function getTranslationsPage(
  query: TranslationPageQuery
): Promise<PaginatedResponse | null> {
  return (
    (await requestTranslation<PaginatedResponse>(
      buildTranslationsPageUrl(query)
    )) ?? null
  )
}
