import { FONT_PRELOAD_RAW, MAX_PRELOADED_FONTS } from './constants/font_preload'

export function parseFontPreloadTags(
  rawJson: string = FONT_PRELOAD_RAW
): string[] {
  if (rawJson.startsWith('__NUC_')) {
    return []
  }

  try {
    const parsed = JSON.parse(rawJson)
    if (!Array.isArray(parsed)) return []

    return parsed
      .filter((href): href is string => typeof href === 'string')
      .slice(0, MAX_PRELOADED_FONTS)
      .map(
        (href) =>
          `<link rel="preload" as="font" type="font/woff2" href="${href}" crossorigin>`
      )
  } catch {
    return []
  }
}
