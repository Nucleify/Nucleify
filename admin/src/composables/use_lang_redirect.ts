import { navigateTo, useRoute } from '#imports'

/** Redirect within the current admin language; `:param` segments resolve from the route. */
export function useLangRedirect(
  path: string,
  options?: Parameters<typeof navigateTo>[1]
) {
  const route = useRoute()
  const lang = String(route.params.lang || 'en')
  const resolved = path.replace(/:(\w+)/g, (_, key: string) =>
    String(route.params[key] || '')
  )
  return navigateTo(`/${lang}${resolved}`, options)
}
