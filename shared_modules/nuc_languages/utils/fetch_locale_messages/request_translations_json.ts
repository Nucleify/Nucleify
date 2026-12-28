import { getNuxtFetch } from './get_nuxt_fetch'
import { resolveAbsoluteFetchUrl } from './resolve_absolute_fetch_url'

export async function requestTranslationsJson(
  url: string
): Promise<unknown | null> {
  const isServer = typeof window === 'undefined'
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (!isServer) {
    headers['Cache-Control'] = 'no-cache'
    headers.Pragma = 'no-cache'
  }

  const nuxtFetch = getNuxtFetch()
  if (nuxtFetch) {
    try {
      return await nuxtFetch<unknown>(url, {
        cache: 'no-store',
        credentials: 'include',
        headers,
      })
    } catch {
      return null
    }
  }

  try {
    const response = await fetch(
      await resolveAbsoluteFetchUrl(url),
      isServer
        ? ({
            headers,
            credentials: 'include',
            next: { revalidate: 30 },
          } as RequestInit)
        : ({
            cache: 'no-store',
            headers,
            credentials: 'include',
          } as RequestInit)
    )
    if (!response.ok) return null
    return (await response.json()) as unknown
  } catch {
    return null
  }
}
