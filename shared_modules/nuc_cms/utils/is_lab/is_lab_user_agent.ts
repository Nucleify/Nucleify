import { LAB_UA } from './constants'

/**
 * PSI spoofs `navigator.userAgent` in-page; the HTTP request UA still
 * contains `Chrome-Lighthouse` - detect labs from that string.
 */
export function isLabUserAgent(ua: string | null | undefined): boolean {
  return Boolean(ua && LAB_UA.test(ua))
}
