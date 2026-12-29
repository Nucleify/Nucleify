import { matchNavDestinations, visibleApiMatch, mapApiSearchRow, mergeSearchHits } from '../../../../utils/admin_search'
import type { AdminSearchApiRow, AdminSearchHit } from '../../../../utils/admin_search'
import type { Ctx } from '../types'

import { apiRequest, resolveApiHandleData } from '@shared_modules'

export async function runSearch(ctx: Ctx) {
  const q = ctx.query.value.trim()
  ctx.active.value = 0
  if (q.length < 2) {
    ctx.results.value = []
    ctx.open.value = false
    return
  }
  const id = ++ctx.req
  ctx.searching.value = true
  ctx.open.value = true
  const nav = matchNavDestinations(ctx.props.lang, q)
  try {
    const rows =
      (resolveApiHandleData<AdminSearchApiRow[]>(await apiRequest<AdminSearchApiRow[]>(
        `/api/admin/search?q=${encodeURIComponent(q)}`
      ))) ?? []
    if (id !== ctx.req) return
    const filtered = rows.filter(
      (row) => visibleApiMatch(row, q) || q.length >= 3
    )
    const apiHits = filtered
      .map((row) => mapApiSearchRow(ctx.props.lang, row))
      .filter((row): row is AdminSearchHit => row !== null)
    ctx.results.value = mergeSearchHits(nav, apiHits, 10).map(ctx.withMeta)
  } catch {
    if (id !== ctx.req) return
    ctx.results.value = mergeSearchHits(nav, [], 10).map(ctx.withMeta)
  } finally {
    if (id === ctx.req) ctx.searching.value = false
  }
}
