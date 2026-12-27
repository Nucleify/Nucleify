import { SMASH_TOKENS } from './constants'

export function tokenizeSmash(segment: string): string[] {
  const tokens: string[] = []
  let rest = segment.toLowerCase()

  while (rest.length > 0) {
    const hit = SMASH_TOKENS.find(
      (token) => rest === token || rest.startsWith(token)
    )
    if (!hit) return []
    tokens.push(hit)
    rest = rest.slice(hit.length)
  }

  return tokens
}
