import {
  FOOTER_TEMPLATE_COMPANY,
  FOOTER_TEMPLATE_HOME,
  FOOTER_TEMPLATE_INVESTOR,
} from './constants'
import type { FooterTemplateId } from './types'

export function footerTemplateForPageSlug(slug: string): FooterTemplateId {
  const key = String(slug || '')
    .trim()
    .replace(/^\/+|\/+$/g, '')
  if (key === 'investor') return FOOTER_TEMPLATE_INVESTOR
  if (key === 'migrations-company') return FOOTER_TEMPLATE_COMPANY
  return FOOTER_TEMPLATE_HOME
}
