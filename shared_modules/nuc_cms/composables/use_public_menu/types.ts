export type PublicMenuItem = {
  label: string
  href: string
  children?: PublicMenuItem[]
}

export type PublicMenuPayload = {
  slug: string
  locale: string
  label: string
  items: PublicMenuItem[]
  source: 'cms' | 'missing'
}
