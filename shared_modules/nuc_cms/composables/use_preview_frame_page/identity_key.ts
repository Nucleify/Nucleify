import type { PageSection } from '../../cms/validate_layout'

/** Order-independent section identity (add/remove / type change). */
export function identityKey(sections: PageSection[]): string {
  return [...sections]
    .map((s) => `${s.id}:${s.type}`)
    .sort()
    .join('|')
}
