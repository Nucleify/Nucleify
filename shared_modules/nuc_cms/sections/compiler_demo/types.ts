/** Token kinds for marketing compiler emit snippets (no Shiki dependency). */
export type SnippetTokenKind =
  | 'plain'
  | 'kw'
  | 'str'
  | 'type'
  | 'fn'
  | 'tag'
  | 'attr'
  | 'comment'
  | 'punct'
  | 'num'

export type SnippetToken = {
  kind: SnippetTokenKind
  text: string
}
