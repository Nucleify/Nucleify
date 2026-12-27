import { navigateTo, useRoute } from '#imports'

/** The settings global is edited through pages — send editors there. */
export function redirectSettingsGlobal() {
  const route = useRoute()
  if (String(route.params.slug || '') !== 'settings') return
  const lang = String(route.params.lang || 'en')
  return navigateTo(`/${lang}/collections/pages`, { replace: true })
}
