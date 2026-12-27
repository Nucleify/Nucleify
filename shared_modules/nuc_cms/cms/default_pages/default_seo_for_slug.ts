import {
  COMPANY_PAGE_SEO,
  HOME_PAGE_SEO,
  INVESTOR_PAGE_SEO,
  THANK_YOU_PAGE_SEO,
} from '../defaults/marketing_props'

/** Canonical marketing SEO defaults — same shape as admin `seo` group / cms_documents.data.seo. */
export function defaultSeoForSlug(slug: string): typeof HOME_PAGE_SEO | null {
  if (slug === 'home') return { ...HOME_PAGE_SEO }
  if (slug === 'investor') return { ...INVESTOR_PAGE_SEO }
  if (slug === 'migrations-company') return { ...COMPANY_PAGE_SEO }
  if (slug === 'thank-you') return { ...THANK_YOU_PAGE_SEO }
  return null
}
