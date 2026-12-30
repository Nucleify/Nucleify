import { asI18nMessageTarget } from './as_i18n_message_target'
import type { TranslationMessages } from './types'

export function applyDbMessagesToI18n(
  nuxtI18n: unknown,
  allMessages: TranslationMessages
): void {
  const i18n = asI18nMessageTarget(nuxtI18n)
  if (!i18n) return
  for (const locale of ['en', 'pl', 'vn'] as const) {
    const msgs = allMessages[locale]
    if (!msgs || Object.keys(msgs).length === 0) continue
    i18n.setLocaleMessage(locale, msgs)
  }
}
