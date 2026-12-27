import { chromeFlag } from './chrome_flag'
import { emptyModel } from './empty_model'
import { resolveSeo } from './resolve_seo'
import type { CmsDocumentRow, DocumentFormModel } from './types'

export function fromDocument(doc: CmsDocumentRow): DocumentFormModel {
  const data = doc.data ?? {}
  return {
    ...emptyModel(),
    ...data,
    title: doc.title || '',
    slug: doc.slug || '',
    status: doc.status || 'draft',
    locale: doc.locale || 'en',
    template: String(doc.template || 'rail').trim() || 'rail',
    publishedAt: doc.published_at || '',
    translationGroup: doc.translation_group || '',
    sections: Array.isArray(data.sections) ? data.sections : [],
    body: Array.isArray(data.body) ? data.body : [],
    seo: resolveSeo(doc.slug || '', data.seo),
    enableIris: chromeFlag(data.enableIris),
    showMenu: chromeFlag(data.showMenu, false),
    menuSlug:
      typeof data.menuSlug === 'string' && data.menuSlug.trim()
        ? data.menuSlug.trim()
        : 'primary',
    showRail: chromeFlag(data.showRail),
    showShear: chromeFlag(data.showShear),
    showFooter: chromeFlag(data.showFooter),
    footerMenuSlug:
      typeof data.footerMenuSlug === 'string' ? data.footerMenuSlug.trim() : '',
    footerTemplate:
      typeof data.footerTemplate === 'string' && data.footerTemplate.trim()
        ? data.footerTemplate.trim()
        : 'home',
  }
}
