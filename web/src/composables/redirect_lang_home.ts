import { navigateTo, useRoute } from 'nuxt/app'

export async function redirectLangHome(): Promise<void> {
  const route = useRoute()
  const lang = String(route.params.lang || 'en')

  if (['en', 'pl', 'vn'].includes(lang)) {
    await navigateTo(`/${lang}/home`, { redirectCode: 302 })
  }
}
