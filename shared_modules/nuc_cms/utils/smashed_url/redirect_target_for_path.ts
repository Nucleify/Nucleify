import { ASSET_FIRST, DEAD_ROOTS, LOCALE_CODES } from './constants'
import { hasDuplicateAdjacent } from './has_duplicate_adjacent'
import { homeForLocale } from './home_for_locale'
import { isSmashedSegment } from './is_smashed_segment'
import { localeHint } from './locale_hint'

import { NUC_DOCS_ORIGIN } from '../../cms/defaults/content/home'

/**
 * Legacy / smashed paths → living home.
 * Docs live on docs.nucleify.io - rewrite old same-host `/…/docs/…` there.
 */
export function redirectTargetForPath(pathname: string): string | null {
  const path = pathname.split('?')[0] || '/'
  const parts = path.split('/').filter(Boolean)
  if (parts.length === 0) return null

  const first = parts[0]!
  if (ASSET_FIRST.has(first)) return null

  // Nuxt payloadExtraction serves `/…/_payload.js` under the page path.
  // Must not collapse those onto home or hydration loads HTML as a module.
  const last = parts[parts.length - 1]!
  if (last === '_payload.js' || last === '_payload.json') return null

  // Docs moved off nucleify.io - send locale docs paths to the docs host.
  if (LOCALE_CODES.has(first) && parts[1] === 'docs') {
    const rest = parts.slice(1).join('/')
    return `${NUC_DOCS_ORIGIN}/${first}/${rest}`
  }

  // Exact living marketing home.
  if (LOCALE_CODES.has(first) && parts[1] === 'home' && parts.length === 2) {
    return null
  }

  // Exact living investor pitch.
  if (
    LOCALE_CODES.has(first) &&
    parts[1] === 'investor' &&
    parts.length === 2
  ) {
    return null
  }

  // Exact living migrations-company pitch.
  if (
    LOCALE_CODES.has(first) &&
    parts[1] === 'migrations-company' &&
    parts.length === 2
  ) {
    return null
  }

  // Exact living CMS company page (separate from migrations-company).
  if (LOCALE_CODES.has(first) && parts[1] === 'company' && parts.length === 2) {
    return null
  }

  // Exact living thank-you (post contact form).
  if (
    LOCALE_CODES.has(first) &&
    parts[1] === 'thank-you' &&
    parts.length === 2
  ) {
    return null
  }

  // Living blog index + post slug (`/{lang}/blog`, `/{lang}/blog/{slug}`).
  if (
    LOCALE_CODES.has(first) &&
    parts[1] === 'blog' &&
    (parts.length === 2 || parts.length === 3)
  ) {
    return null
  }

  // Bare locale is handled by routeRules.
  if (LOCALE_CODES.has(first) && parts.length === 1) return null

  const locale = localeHint(parts)

  // Any smashed segment (canonical bug + relative crawl compounding).
  if (parts.some((part) => isSmashedSegment(part))) {
    return homeForLocale(locale)
  }

  // `/en/services/services/...`, `/home/home/...`
  if (hasDuplicateAdjacent(parts)) {
    return homeForLocale(locale)
  }

  // Template leftovers from the old sitemap.
  if (path.includes('{') || path.includes('}')) {
    return homeForLocale(locale)
  }

  // `/{lang}/home/...` extras no longer exist.
  if (LOCALE_CODES.has(first) && parts[1] === 'home' && parts.length > 2) {
    return homeForLocale(first)
  }

  // `/{lang}/investor/...` extras - collapse to investor root.
  if (LOCALE_CODES.has(first) && parts[1] === 'investor' && parts.length > 2) {
    return `/${first}/investor`
  }

  // `/{lang}/migrations-company/...` extras - collapse to page root.
  if (
    LOCALE_CODES.has(first) &&
    parts[1] === 'migrations-company' &&
    parts.length > 2
  ) {
    return `/${first}/migrations-company`
  }

  // `/{lang}/company/...` extras - collapse to company root.
  if (LOCALE_CODES.has(first) && parts[1] === 'company' && parts.length > 2) {
    return `/${first}/company`
  }

  // `/{lang}/thank-you/...` extras - collapse to thank-you root.
  if (LOCALE_CODES.has(first) && parts[1] === 'thank-you' && parts.length > 2) {
    return `/${first}/thank-you`
  }

  // `/{lang}/blog/...` extras beyond post slug - collapse to blog index.
  if (LOCALE_CODES.has(first) && parts[1] === 'blog' && parts.length > 3) {
    return `/${first}/blog`
  }

  // `/{lang}/services|legal|about-us|...` — known dead marketing tree only.
  // Arbitrary CMS slugs must reach `[lang]/[slug]` (existence → render / else → home).
  if (
    LOCALE_CODES.has(first) &&
    parts[1] &&
    DEAD_ROOTS.has(parts[1]) &&
    parts[1] !== 'home'
  ) {
    return homeForLocale(first)
  }

  // First segment must be a real locale (`en` | `pl` | `vn`). Anything else
  // (`/afdhjzfhdsjshfdj/home`, glued junk, dead roots) is crawl noise — do not
  // let `[lang]/[slug]` await a 404 locale fetch before painting sections.
  if (!LOCALE_CODES.has(first)) {
    return homeForLocale(locale)
  }

  return null
}
