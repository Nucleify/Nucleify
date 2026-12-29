import { COOKIE_REGEX } from '../../constants'

export function readBrowserCookie(): boolean {
  const match = document.cookie.match(COOKIE_REGEX)
  return match ? match[1] !== 'false' : true
}
