export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type RailItem = {
  label: string
  to: string
  badge?: string | number
  /** Highlight only on this exact path, not on nested routes. */
  exact?: boolean
}

export type RailGroup = { label: string; items: RailItem[] }

export type AdminRailItem = RailItem

export type AdminRailGroup = RailGroup

export interface RailProps {
  lang: string
  email: string
  groups: RailGroup[]
}

export type RailEmit = {
  (event: 'sign-out'): void
}
