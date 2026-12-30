import {
  type AdminSearchApiRow,
  type AdminSearchHit,
  mapApiSearchRow,
  matchNavDestinations,
  mergeSearchHits,
  visibleApiMatch,
} from '@admin'
import type { Ctx } from '../types'

import { apiRequest, resolveApiHandleData } from '@shared_modules'

export async function runSearch(ctx: Ctx, value: string) {
  const q = value.trim()
  if (!q) {
    ctx.hits.value = []
    return
  }
  const nav = matchNavDestinations(ctx.props.lang, q)
  ctx.loading.value = true
  try {
    const rows =
      (resolveApiHandleData<AdminSearchApiRow[]>(await apiRequest<AdminSearchApiRow[]>(
        `/api/admin/search?q=${encodeURIComponent(q)}`
      ))) ?? []
    const strict = rows.filter((row) => visibleApiMatch(row, q))
    const apiRows = strict.length > 0 ? strict : q.length >= 3 ? rows : []
    const apiHits = apiRows
      .map((row) => mapApiSearchRow(ctx.props.lang, row))
      .filter((row): row is AdminSearchHit => row !== null)
    ctx.hits.value = mergeSearchHits(nav, apiHits)
    ctx.active.value = 0
  } catch {
    ctx.hits.value = mergeSearchHits(nav, [])
    ctx.active.value = 0
  } finally {
    ctx.loading.value = false
  }
}
