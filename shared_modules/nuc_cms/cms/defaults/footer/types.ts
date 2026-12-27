import type { FOOTER_SEPARATOR_IDS, FOOTER_TEMPLATE_IDS } from './constants'

export type FooterTemplateId = (typeof FOOTER_TEMPLATE_IDS)[number]

export type FooterLink = { label: string; href: string }

export type FooterSeparatorId = (typeof FOOTER_SEPARATOR_IDS)[number]

export type FooterTemplateData = {
  brand: string
  links: FooterLink[]
  /** Glyph between links; `none` = gap only. */
  separator: FooterSeparatorId
}

export type FooterTemplatesMap = Record<FooterTemplateId, FooterTemplateData>
