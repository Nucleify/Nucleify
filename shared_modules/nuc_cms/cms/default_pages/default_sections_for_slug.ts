import {
  DEFAULT_COMPANY_SECTIONS,
  DEFAULT_HOME_SECTIONS,
  DEFAULT_INVESTOR_SECTIONS,
  DEFAULT_THANK_YOU_SECTIONS,
} from './constants'
import type { PageSection } from '../validate_layout'

export function defaultSectionsForSlug(slug: string): PageSection[] {
  if (slug === 'home') return DEFAULT_HOME_SECTIONS.map((s) => ({ ...s }))
  if (slug === 'investor')
    return DEFAULT_INVESTOR_SECTIONS.map((s) => ({ ...s }))
  if (slug === 'migrations-company')
    return DEFAULT_COMPANY_SECTIONS.map((s) => ({ ...s }))
  if (slug === 'thank-you')
    return DEFAULT_THANK_YOU_SECTIONS.map((s) => ({ ...s }))
  return []
}
