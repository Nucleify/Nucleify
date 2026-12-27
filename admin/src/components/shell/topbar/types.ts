export interface TopbarProps {
  title: string
  crumbs?: { label: string; to?: string }[]
  accountTo?: string
  email?: string
}

export type TopbarEmit = {
  (event: 'toggle-rail'): void
  (event: 'open-search'): void
  (event: 'sign-out'): void
}
