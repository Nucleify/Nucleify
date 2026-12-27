export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface CommandPaletteProps {
  open: boolean
  lang: string
}

export type CommandPaletteEmit = {
  (event: 'close'): void
}
