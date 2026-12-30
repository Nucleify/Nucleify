import type { Action } from '@admin'

export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface OverflowMenuProps {
  actions: Action[]
  label: string
  text: string
  disabled: boolean
  compact: boolean
  icon: 'options' | 'more' | ''
}
