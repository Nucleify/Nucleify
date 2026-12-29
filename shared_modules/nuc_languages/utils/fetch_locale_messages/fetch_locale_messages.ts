import { buildTranslationsUrl } from './build_translations_url'
import { normalizeTranslationPayload } from './normalize_translation_payload'
import { requestTranslationsJson } from './request_translations_json'
import type { LocaleDict } from './types'

export async function fetchLocaleMessages(
  locale: string
): Promise<LocaleDict | null> {
  const raw = await requestTranslationsJson(buildTranslationsUrl(locale))
  return normalizeTranslationPayload(raw)
}
