import type { FooterSeparatorId, FooterTemplateId } from './types'

export const FOOTER_TEMPLATE_HOME = 'home' as const
export const FOOTER_TEMPLATE_INVESTOR = 'investor' as const
export const FOOTER_TEMPLATE_COMPANY = 'company' as const

/** @deprecated use FOOTER_TEMPLATE_HOME — kept for legacy global drafts */
export const FOOTER_TEMPLATE_CLOSE = FOOTER_TEMPLATE_HOME

export const FOOTER_TEMPLATE_IDS = [
  FOOTER_TEMPLATE_HOME,
  FOOTER_TEMPLATE_INVESTOR,
  FOOTER_TEMPLATE_COMPANY,
] as const

export const FOOTER_SEPARATOR_DOT = 'dot' as const
export const FOOTER_SEPARATOR_BULLET = 'bullet' as const
export const FOOTER_SEPARATOR_PIPE = 'pipe' as const
export const FOOTER_SEPARATOR_SLASH = 'slash' as const
export const FOOTER_SEPARATOR_NONE = 'none' as const

export const FOOTER_SEPARATOR_IDS = [
  FOOTER_SEPARATOR_DOT,
  FOOTER_SEPARATOR_BULLET,
  FOOTER_SEPARATOR_PIPE,
  FOOTER_SEPARATOR_SLASH,
  FOOTER_SEPARATOR_NONE,
] as const

export const FOOTER_SEPARATOR_OPTIONS: {
  label: string
  value: FooterSeparatorId
  sample: string
}[] = [
  { label: 'Dot (·)', value: FOOTER_SEPARATOR_DOT, sample: '·' },
  { label: 'Bullet (•)', value: FOOTER_SEPARATOR_BULLET, sample: '•' },
  { label: 'Pipe (|)', value: FOOTER_SEPARATOR_PIPE, sample: '|' },
  { label: 'Slash (/)', value: FOOTER_SEPARATOR_SLASH, sample: '/' },
  { label: 'None', value: FOOTER_SEPARATOR_NONE, sample: '' },
]

export const FOOTER_TEMPLATE_OPTIONS: {
  label: string
  value: FooterTemplateId
  page: string
  description: string
}[] = [
  {
    label: 'Home',
    value: FOOTER_TEMPLATE_HOME,
    page: '/en/home',
    description: 'Links under the contact form on the product home page',
  },
  {
    label: 'Investor',
    value: FOOTER_TEMPLATE_INVESTOR,
    page: '/en/investor',
    description: 'Links under the ask form on the investor pitch',
  },
  {
    label: 'Migrations company',
    value: FOOTER_TEMPLATE_COMPANY,
    page: '/en/migrations-company',
    description: 'Links under the ask form on the migrations-company pitch',
  },
]
