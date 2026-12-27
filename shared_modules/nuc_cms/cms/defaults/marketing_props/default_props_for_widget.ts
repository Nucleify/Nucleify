import {
  COMPANY_SECTION_DEFAULTS,
  HOME_SECTION_DEFAULTS,
  INVESTOR_SECTION_DEFAULTS,
  THANK_YOU_SECTION_DEFAULTS,
} from './constants/section_defaults'

export function defaultPropsForWidget(type: string): Record<string, unknown> {
  const fromHome = (
    HOME_SECTION_DEFAULTS as Record<string, Record<string, unknown>>
  )[type]
  if (fromHome) return structuredClone(fromHome) as Record<string, unknown>
  const fromInv = (
    INVESTOR_SECTION_DEFAULTS as Record<string, Record<string, unknown>>
  )[type]
  if (fromInv) return structuredClone(fromInv) as Record<string, unknown>
  const fromCompany = (
    COMPANY_SECTION_DEFAULTS as Record<string, Record<string, unknown>>
  )[type]
  if (fromCompany)
    return structuredClone(fromCompany) as Record<string, unknown>
  const fromThanks = (
    THANK_YOU_SECTION_DEFAULTS as Record<string, Record<string, unknown>>
  )[type]
  if (fromThanks) return structuredClone(fromThanks) as Record<string, unknown>
  return {}
}
