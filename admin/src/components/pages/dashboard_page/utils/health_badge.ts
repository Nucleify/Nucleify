export function healthBadge(status: string) {
  if (status === 'ok') return 'published'
  if (status === 'warn') return 'pending'
  if (status === 'error') return 'trash'
  return 'draft'
}
