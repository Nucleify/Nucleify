/** Formats ISO 8601 datetime for <lastmod>; returns empty string on invalid/missing input. */
export function formatLastmod(
  timestamp?: string | number | Date | null
): string {
  if (!timestamp) return ''
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp)
  return Number.isNaN(date.getTime())
    ? ''
    : `<lastmod>${date.toISOString()}</lastmod>`
}
