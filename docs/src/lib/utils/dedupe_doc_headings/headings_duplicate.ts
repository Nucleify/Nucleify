import { normalizeDocHeadingText } from './normalize_doc_heading_text'

export function headingsDuplicate(a: string, b: string): boolean {
  const na = normalizeDocHeadingText(a)
  const nb = normalizeDocHeadingText(b)
  if (!na || !nb) return false
  if (na === nb) return true
  const short = na.length <= nb.length ? na : nb
  const long = na.length > nb.length ? na : nb
  if (short.length < 8) return false
  if (long.includes(short) && short.length / long.length >= 0.55) return true
  return false
}
