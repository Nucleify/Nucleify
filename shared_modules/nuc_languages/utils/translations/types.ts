export type TranslationMessages = Record<string, Record<string, string>>

export type I18nMessageTarget = {
  setLocaleMessage: (locale: string, msg: Record<string, string>) => void
}
