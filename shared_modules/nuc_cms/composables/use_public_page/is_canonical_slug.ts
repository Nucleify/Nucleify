import { CANONICAL } from './constants'

export function isCanonicalSlug(slug: string): boolean {
  return CANONICAL.has(slug)
}
