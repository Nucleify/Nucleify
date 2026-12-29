import { resolveApiUrl } from './resolve_api_url'

export function buildRequestUrl(
  url: string,
  id: string | number | null,
  params: Record<string, unknown>
): string {
  const requestPath = id != null && id !== '' ? `${url}/${id}` : url
  const requestUrl = resolveApiUrl(requestPath)

  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue
    searchParams.append(key, String(value))
  }

  const queryString = searchParams.toString()
  if (!queryString) return requestUrl

  return `${requestUrl}${requestUrl.includes('?') ? '&' : '?'}${queryString}`
}
