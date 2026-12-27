import { tokenizeSmash } from './tokenize_smash'

/** True when a path segment is several old slugs glued without `/`. */
export function isSmashedSegment(segment: string): boolean {
  if (!segment || segment.includes('.') || segment.includes('{')) return false
  const tokens = tokenizeSmash(segment)
  return tokens.length >= 2
}
