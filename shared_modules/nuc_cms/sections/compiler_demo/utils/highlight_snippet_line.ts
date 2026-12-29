import { classifyIdent } from './classify_ident'
import { pushPlain } from './push_plain'
import { readString } from './read_string'
import { tokenizeMarkup } from './tokenize_markup'
import type { SnippetToken } from '../types'

/**
 * Lightweight line highlighter for home compiler emit board.
 * Covers TS/JSX, Vue SFC tags, Svelte runes, and Astro fences.
 */
export function highlightSnippetLine(line: string): SnippetToken[] {
  if (!line) return [{ kind: 'plain', text: ' ' }]

  const trimmed = line.trim()
  if (trimmed === '---') return [{ kind: 'punct', text: line }]
  if (trimmed.startsWith('<!--') || trimmed.startsWith('//')) {
    return [{ kind: 'comment', text: line }]
  }

  const out: SnippetToken[] = []
  let i = 0

  while (i < line.length) {
    const ch = line[i]!

    if (ch === '<' && /[A-Za-z/!]/.test(line[i + 1] ?? '')) {
      const close = line.indexOf('>', i)
      const end = close === -1 ? line.length : close + 1
      const chunk = line.slice(i, end)
      const hasClose = chunk.endsWith('>')
      const inner = chunk.slice(1, hasClose ? -1 : undefined)
      out.push({ kind: 'punct', text: '<' })
      out.push(...tokenizeMarkup(inner))
      if (hasClose) out.push({ kind: 'punct', text: '>' })
      i = end
      continue
    }

    if (ch === '"' || ch === "'") {
      const end = readString(line, i)
      out.push({ kind: 'str', text: line.slice(i, end) })
      i = end
      continue
    }

    if (ch === '`') {
      let j = i + 1
      while (j < line.length && line[j] !== '`') j += 1
      if (j < line.length) j += 1
      out.push({ kind: 'str', text: line.slice(i, j) })
      i = j
      continue
    }

    if (/\d/.test(ch) && (i === 0 || !/[\w$]/.test(line[i - 1]!))) {
      let j = i + 1
      while (j < line.length && /[\d._]/.test(line[j]!)) j += 1
      out.push({ kind: 'num', text: line.slice(i, j) })
      i = j
      continue
    }

    if (/[A-Za-z_$@]/.test(ch)) {
      let j = i + 1
      while (j < line.length && /[\w$]/.test(line[j]!)) j += 1
      const ident = line.slice(i, j)
      let kind = classifyIdent(ident)
      if (kind === 'plain') {
        let k = j
        while (k < line.length && /\s/.test(line[k]!)) k += 1
        if (line[k] === '(') kind = 'fn'
      }
      out.push({ kind, text: ident })
      i = j
      continue
    }

    if ('{}[]().,;:?!|&<>+-*/%='.includes(ch)) {
      out.push({ kind: 'punct', text: ch })
      i += 1
      continue
    }

    pushPlain(out, ch)
    i += 1
  }

  return out.length ? out : [{ kind: 'plain', text: line }]
}
