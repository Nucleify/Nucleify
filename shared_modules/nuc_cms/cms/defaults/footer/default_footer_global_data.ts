import { defaultFooterTemplates } from './default_footer_templates'

export function defaultFooterGlobalData(lang = 'en'): Record<string, unknown> {
  return {
    menuSlug: '',
    templates: defaultFooterTemplates(lang),
  }
}
