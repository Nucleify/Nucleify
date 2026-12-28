import type { Token } from 'marked'

export function plainTextFromInlineTokens(tokens: Token[] | undefined): string {
  if (!tokens?.length) return ''

  return tokens
    .map((token) => {
      if (token.type === 'text') return token.text
      if (token.type === 'codespan') return token.text
      if ('tokens' in token && token.tokens) {
        return plainTextFromInlineTokens(token.tokens as Token[])
      }
      return 'raw' in token && typeof token.raw === 'string' ? token.raw : ''
    })
    .join('')
}
