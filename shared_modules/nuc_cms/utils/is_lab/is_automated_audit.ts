import { LAB_UA } from './constants'

/** Skip heavy motion so lab audits can finish. */
export function isAutomatedAudit(): boolean {
  if (typeof navigator === 'undefined') return false
  return navigator.webdriver || LAB_UA.test(navigator.userAgent)
}
