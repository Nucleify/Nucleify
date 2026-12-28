import { COOKIE_KEY, COOKIE_MAX_AGE } from '../../constants'

export function writeBrowserCookie(value: boolean): void {
  document.cookie = `${COOKIE_KEY}=${value}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`
}
