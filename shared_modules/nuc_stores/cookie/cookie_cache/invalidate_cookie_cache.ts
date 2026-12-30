import { cookieCache } from './state'

export function invalidateCookieCache(): void {
  cookieCache.source = ''
  cookieCache.values = null
}
