import { FOOTER_TEMPLATE_HOME } from './constants'
import { defaultFooterGlobalData } from './default_footer_global_data'
import { defaultFooterTemplates } from './default_footer_templates'
import { isFooterTemplateId } from './is_footer_template_id'
import { readLinks } from './read_links'
import { readTemplate } from './read_template'
import type { FooterTemplatesMap } from './types'

/**
 * Normalize legacy `{ brand, links, template }` drafts into `{ templates }`.
 */
export function normalizeFooterGlobalData(
  raw: Record<string, unknown> | null | undefined,
  lang = 'en'
): Record<string, unknown> {
  const defaults = defaultFooterGlobalData(lang)
  const data = raw && typeof raw === 'object' ? raw : {}
  const fallbacks = defaultFooterTemplates(lang)

  const templatesRaw =
    data.templates &&
    typeof data.templates === 'object' &&
    !Array.isArray(data.templates)
      ? (data.templates as Record<string, unknown>)
      : null

  const templates: FooterTemplatesMap = {
    home: readTemplate(templatesRaw?.home, fallbacks.home),
    investor: readTemplate(templatesRaw?.investor, fallbacks.investor),
    company: readTemplate(templatesRaw?.company, fallbacks.company),
  }

  // Legacy single-template draft → seed home (or mapped template).
  if (!templatesRaw) {
    const legacyLinks = readLinks(data.links)
    const legacyBrand = String(data.brand || '').trim()
    if (legacyLinks.length || legacyBrand) {
      const legacyId =
        (data.template as string) === 'close'
          ? FOOTER_TEMPLATE_HOME
          : isFooterTemplateId(data.template)
            ? data.template
            : FOOTER_TEMPLATE_HOME
      templates[legacyId] = {
        brand: legacyBrand || fallbacks[legacyId].brand,
        links: legacyLinks.length ? legacyLinks : fallbacks[legacyId].links,
        separator: fallbacks[legacyId].separator,
      }
    }
  }

  return {
    menuSlug: String(data.menuSlug ?? defaults.menuSlug).trim(),
    templates,
  }
}
