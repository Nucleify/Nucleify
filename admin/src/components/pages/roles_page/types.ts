export type RoleRow = {
  id: string
  slug: string
  name: string
  description: string
  permission_slugs: string[]
}

export type PermRow = { id: string; slug: string; name: string }

export type MatrixRow = {
  resource: string
  label: string
  actions: Record<string, string>
}
