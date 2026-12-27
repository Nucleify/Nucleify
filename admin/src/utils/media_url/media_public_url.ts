export function mediaPublicUrl(
  row: {
    public_url?: string | null
    storage_path?: string | null
  },
  supabaseUrl = ''
): string {
  const direct = String(row.public_url || '').trim()
  if (direct) return direct
  const path = String(row.storage_path || '').trim()
  if (!path) return ''
  const base = String(supabaseUrl || '').replace(/\/$/, '')
  if (base) return `${base}/storage/v1/object/public/cms-media/${path}`
  return `/storage/v1/object/public/cms-media/${path}`
}
