import { parseCookies } from '../cookie_cache'

export function cookieGetItem(name: string): string | undefined {
  if (typeof document === 'undefined') {
    return undefined
  }

  return parseCookies().get(name)
}
