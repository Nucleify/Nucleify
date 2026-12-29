import { adminNavIconSvg } from '../admin_nav_icons'
import { NAV_DESTINATIONS } from './constants'
import type { AdminSearchHit } from './types'

export function matchNavDestinations(
  lang: string,
  query: string
): AdminSearchHit[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  return NAV_DESTINATIONS.filter((dest) => {
    const hay = [
      dest.label,
      dest.group,
      ...(dest.keywords ?? []),
    ]
      .join(' ')
      .toLowerCase()
    return hay.includes(needle) || dest.label.toLowerCase().startsWith(needle)
  }).map((dest) => ({
    id: `nav:${dest.path || 'dashboard'}`,
    kind: 'navigate' as const,
    title: dest.label,
    badge: dest.group,
    icon: adminNavIconSvg(dest.label),
    to: `/${lang}${dest.path}`,
  }))
}
