import { BUILTINS, KEYWORDS, TYPES } from '../constants'
import type { SnippetTokenKind } from '../types'

export function classifyIdent(name: string): SnippetTokenKind {
  if (KEYWORDS.has(name)) return 'kw'
  if (TYPES.has(name) || /^[A-Z]/.test(name)) return 'type'
  if (BUILTINS.has(name) || name.startsWith('$')) return 'fn'
  return 'plain'
}
