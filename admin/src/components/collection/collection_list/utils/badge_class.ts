import type { Ctx } from './context'

export function badgeClass(ctx: Ctx, row: Record<string, unknown>, key: string): string {
  const value = String(row[key] ?? '').toLowerCase()
  if (value === 'published' || value === 'active' || value === 'approved') {
    return 'admin-badge--ok'
  }
  if (value === 'trash' || value === 'spam') return 'admin-badge--danger'
  if (value === 'scheduled' || value === 'pending') return 'admin-badge--info'
  return 'admin-badge--warn'
}
