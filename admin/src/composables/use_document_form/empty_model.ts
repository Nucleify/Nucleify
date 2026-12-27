import type { DocumentFormModel } from './types'

export function emptyModel(): DocumentFormModel {
  return {
    title: '',
    slug: '',
    status: 'draft',
    locale: 'en',
    sections: [],
    body: [],
    seo: { title: '', description: '', robots: 'index,follow' },
    publishedAt: '',
    excerpt: '',
    featuredImage: '',
    enableIris: true,
    showMenu: false,
    menuSlug: 'primary',
    showRail: true,
    showShear: true,
    showFooter: true,
    footerMenuSlug: '',
    footerTemplate: 'home',
    template: 'rail',
    translationGroup: '',
  }
}
