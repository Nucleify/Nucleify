import { resolveLocalized } from '../../utils/resolve_localized'
import { ON_THIS_PAGE } from './constants'

export function docsOnThisPageLabel(lang: string): string {
  return resolveLocalized(ON_THIS_PAGE, lang)
}
