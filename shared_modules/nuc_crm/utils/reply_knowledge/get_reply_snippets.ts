import { REPLY_SNIPPETS, REPLY_SNIPPETS_PL } from './constants'
import type { NucCrmReplySnippetInterface } from './types'

export function getReplySnippets(
  locale?: 'en' | 'pl'
): readonly NucCrmReplySnippetInterface[] {
  return locale === 'pl' ? REPLY_SNIPPETS_PL : REPLY_SNIPPETS
}
