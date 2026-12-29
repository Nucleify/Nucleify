export function extractReferrerHost(referrer: string | undefined): string {
  if (!referrer?.trim()) return ''
  try {
    return new URL(referrer).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}
