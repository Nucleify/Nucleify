import { resolveLocalized } from '../../utils/resolve_localized'
import { DOC_NAV_LABEL } from './constants'

export function docsNavAriaLabel(lang: string): string {
  return resolveLocalized(DOC_NAV_LABEL, lang)
}
