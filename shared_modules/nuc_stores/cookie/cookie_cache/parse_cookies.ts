import { cookieCache } from './state'

export function parseCookies(): Map<string, string> {
  const current = document.cookie
  if (cookieCache.values && cookieCache.source === current) {
    return cookieCache.values
  }

  const values = new Map<string, string>()
  for (const pair of current.split('; ')) {
    const eqIdx = pair.indexOf('=')
    if (eqIdx > 0) {
      values.set(pair.slice(0, eqIdx), pair.slice(eqIdx + 1))
    }
  }

  cookieCache.source = current
  cookieCache.values = values
  return values
}
