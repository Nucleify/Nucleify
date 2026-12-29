export function normalizeLeadEmail(email: string): string {
  const cleaned = email.trim().toLowerCase()
  if (!cleaned || cleaned.endsWith('.invalid')) return ''
  return cleaned
}
