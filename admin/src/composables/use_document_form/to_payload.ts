import { chromeFlag } from './chrome_flag'
import type { DocumentFormModel } from './types'

export function toPayload(
  model: DocumentFormModel,
  collectionSlug: string,
  expectedUpdatedAt?: string
) {
  const isPosts = collectionSlug === 'posts'
  const data: Record<string, unknown> = {
    version: 1,
    seo: model.seo && typeof model.seo === 'object' ? model.seo : {},
    ...(isPosts
      ? {
          body: Array.isArray(model.body) ? model.body : [],
          excerpt: model.excerpt || '',
          featuredImage: model.featuredImage || '',
        }
      : {
          sections: Array.isArray(model.sections) ? model.sections : [],
          enableIris: chromeFlag(model.enableIris),
          showMenu: chromeFlag(model.showMenu, false),
          menuSlug: String(model.menuSlug || 'primary').trim() || 'primary',
          showRail: chromeFlag(model.showRail),
          showShear: chromeFlag(model.showShear),
          showFooter: chromeFlag(model.showFooter),
          footerMenuSlug: String(model.footerMenuSlug || '').trim(),
          footerTemplate:
            String(model.footerTemplate || 'home').trim() || 'home',
        }),
  }

  return {
    title: String(model.title ?? ''),
    slug: String(model.slug ?? ''),
    locale: String(model.locale ?? 'en'),
    status: String(model.status ?? 'draft'),
    template: String(model.template || 'rail').trim() || 'rail',
    publishedAt: model.publishedAt || undefined,
    translationGroup: model.translationGroup || undefined,
    expectedUpdatedAt,
    data,
  }
}
