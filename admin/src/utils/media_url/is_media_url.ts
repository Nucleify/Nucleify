export function isMediaUrl(value: string): boolean {
  const v = value.trim()
  if (!v) return false
  return (
    /^https?:\/\//i.test(v) ||
    v.startsWith('/') ||
    v.startsWith('data:image/')
  )
}
