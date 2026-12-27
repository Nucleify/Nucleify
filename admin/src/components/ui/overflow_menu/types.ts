import type { AdminAction } from '../../../types/actions'

export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface OverflowMenuProps {
  actions: AdminAction[]
  label: string
  text: string
  disabled: boolean
  compact: boolean
  icon: 'options' | 'more' | ''
}
