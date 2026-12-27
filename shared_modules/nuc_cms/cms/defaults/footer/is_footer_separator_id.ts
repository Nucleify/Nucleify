import { FOOTER_SEPARATOR_IDS } from './constants'
import type { FooterSeparatorId } from './types'

export function isFooterSeparatorId(
  value: unknown
): value is FooterSeparatorId {
  return (
    typeof value === 'string' &&
    (FOOTER_SEPARATOR_IDS as readonly string[]).includes(value)
  )
}
