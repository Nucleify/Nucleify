import { ADMIN_NAV_FALLBACK_ICON, ADMIN_NAV_ICONS } from './constants'

export function adminNavIconSvg(label: string): string {
  return ADMIN_NAV_ICONS[label] || ADMIN_NAV_FALLBACK_ICON
}
