import { defaultFooterTemplates } from './default_footer_templates'
import { normalizeFooterGlobalData } from './normalize_footer_global_data'
import type {
  FooterTemplateData,
  FooterTemplateId,
  FooterTemplatesMap,
} from './types'

export function resolveFooterTemplateData(
  data: Record<string, unknown>,
  templateId: FooterTemplateId,
  lang = 'en'
): FooterTemplateData {
  const normalized = normalizeFooterGlobalData(data, lang)
  const templates = normalized.templates as FooterTemplatesMap
  return templates[templateId] ?? defaultFooterTemplates(lang)[templateId]
}
