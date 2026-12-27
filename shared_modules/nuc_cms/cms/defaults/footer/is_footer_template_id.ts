import { FOOTER_TEMPLATE_IDS } from './constants'
import type { FooterTemplateId } from './types'

export function isFooterTemplateId(value: unknown): value is FooterTemplateId {
  return (
    typeof value === 'string' &&
    (FOOTER_TEMPLATE_IDS as readonly string[]).includes(value)
  )
}
