import type { SnippetToken } from '../types'

export function pushPlain(out: SnippetToken[], text: string): void {
  if (!text) return
  const last = out[out.length - 1]
  if (last?.kind === 'plain') {
    last.text += text
    return
  }
  out.push({ kind: 'plain', text })
}
