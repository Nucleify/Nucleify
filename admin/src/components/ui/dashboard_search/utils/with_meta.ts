import type { AdminSearchHit } from '../../../../utils/admin_search'
import type { SearchHit } from '../types'
import type { Ctx } from '../types'

export function withMeta(ctx: Ctx, hit: AdminSearchHit): SearchHit {
  const bits =
    hit.kind === 'document'
      ? [hit.locale, hit.status].filter(Boolean)
      : hit.kind === 'term'
        ? [hit.taxonomy, hit.locale].filter(Boolean)
        : hit.kind === 'media'
          ? [hit.filename].filter(Boolean)
          : []
  return {
    ...hit,
    meta: bits.join(' · '),
  }
}
