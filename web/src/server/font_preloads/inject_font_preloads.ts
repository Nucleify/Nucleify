import type { HtmlRenderContext } from './types'

import { PRELOAD_TAGS } from './constants/preload_tags'

export function injectFontPreloads(html: HtmlRenderContext): void {
  html.head.unshift(...PRELOAD_TAGS)
}
