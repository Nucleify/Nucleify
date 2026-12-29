import { getTranslationState } from './get_translation_state'

import { type SupportedLocale } from '../utils/fetch_locale_messages'

export function cacheLocaleMessages(
  translationState: ReturnType<typeof getTranslationState>,
  locale: SupportedLocale,
  messages: Record<string, string>
): void {
  translationState.value = {
    ...translationState.value,
    [locale]: messages,
  }
}
