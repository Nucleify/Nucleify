/** Token kinds for stack shell command snippets. */
export type CmdTokenKind =
  | 'bin'
  | 'cmd'
  | 'flag'
  | 'key'
  | 'op'
  | 'val'
  | 'path'
  | 'plain'

export type CmdToken = {
  kind: CmdTokenKind
  text: string
}

export type CopyId = 'web' | 'admin' | 'cli'
