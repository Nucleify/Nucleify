import { getTranslationState } from './get_translation_state'

import { type SupportedLocale } from '../utils/fetch_locale_messages'

export function hasCachedLocale(
  translationState: ReturnType<typeof getTranslationState>,
  locale: SupportedLocale
): boolean {
  const cached = translationState.value[locale]
  return Boolean(cached && Object.keys(cached).length > 0)
}
