export function sanitizeFileName(raw: string, ext: 'html' | 'pdf'): string {
  const cleaned = raw
    .trim()
    .replaceAll(/[^a-zA-Z0-9._-]/g, '-')
    .replaceAll(/-+/g, '-')
  if (!cleaned) return `document.${ext}`
  return cleaned.toLowerCase().endsWith(`.${ext}`)
    ? cleaned
    : `${cleaned}.${ext}`
}
