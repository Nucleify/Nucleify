export function mimeLabel(mime?: string) {
  const m = String(mime || '').toLowerCase()
  if (!m) return 'file'
  if (m.startsWith('image/')) return 'image'
  if (m.startsWith('video/')) return 'video'
  if (m.startsWith('audio/')) return 'audio'
  if (m.includes('pdf')) return 'pdf'
  const subtype = m.split('/')[1]
  return subtype || 'file'
}
