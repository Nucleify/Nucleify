import type { FieldSelectOption } from '../../select/types'
import type { Ctx } from '../types'

import { apiRequest, resolveApiHandleData } from '@shared_modules'

export async function loadMenus(ctx: Ctx) {
  try {
    const rows =
      (resolveApiHandleData<
        { slug?: string; label?: string; locale?: string }[]
      >(await apiRequest<
        { slug?: string; label?: string; locale?: string }[]
      >('/api/admin/menus'))) ?? []
    const loc = String(ctx.props.locale || 'en').trim() || 'en'
    const preferred = rows.filter((row) => String(row.locale || 'en') === loc)
    const source = preferred.length ? preferred : rows
    const seen = new Set<string>()
    const next: FieldSelectOption[] = []
    for (const row of source) {
      const slug = String(row.slug || '').trim()
      if (!slug || seen.has(slug)) continue
      seen.add(slug)
      const label = String(row.label || slug).trim() || slug
      next.push({
        label: label === slug ? slug : `${label} (${slug})`,
        value: slug,
      })
    }
    ctx.loaded.value = next
  } catch {
    ctx.loaded.value = []
  }
}
