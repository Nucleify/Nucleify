import { classifyIdent } from './classify_ident'
import { highlightSnippetLine } from './highlight_snippet_line'
import { pushPlain } from './push_plain'
import { readString } from './read_string'
import type { SnippetToken, SnippetTokenKind } from '../types'

export function tokenizeMarkup(inner: string): SnippetToken[] {
  const out: SnippetToken[] = []
  let i = 0
  let sawName = false

  while (i < inner.length) {
    const ch = inner[i]!

    if (/\s/.test(ch)) {
      let j = i + 1
      while (j < inner.length && /\s/.test(inner[j]!)) j += 1
      pushPlain(out, inner.slice(i, j))
      i = j
      continue
    }

    if (ch === '/' || ch === '>') {
      out.push({ kind: 'punct', text: ch })
      i += 1
      continue
    }

    if (ch === '=') {
      out.push({ kind: 'punct', text: '=' })
      i += 1
      continue
    }

    if (ch === '"' || ch === "'") {
      const end = readString(inner, i)
      out.push({ kind: 'str', text: inner.slice(i, end) })
      i = end
      continue
    }

    if (ch === '{') {
      let depth = 1
      let j = i + 1
      while (j < inner.length && depth > 0) {
        if (inner[j] === '{') depth += 1
        else if (inner[j] === '}') depth -= 1
        j += 1
      }
      // Skip outer braces; highlight expression inside.
      out.push({ kind: 'punct', text: '{' })
      out.push(...highlightSnippetLine(inner.slice(i + 1, j - 1)))
      out.push({ kind: 'punct', text: '}' })
      i = j
      continue
    }

    if (/[A-Za-z_$@]/.test(ch)) {
      let j = i + 1
      while (j < inner.length && /[\w$@.-]/.test(inner[j]!)) j += 1
      const ident = inner.slice(i, j)
      let k = j
      while (k < inner.length && /\s/.test(inner[k]!)) k += 1
      const kind: SnippetTokenKind = !sawName
        ? 'tag'
        : inner[k] === '='
          ? 'attr'
          : classifyIdent(ident)
      sawName = true
      out.push({ kind, text: ident })
      i = j
      continue
    }

    out.push({ kind: 'punct', text: ch })
    i += 1
  }

  return out
}
