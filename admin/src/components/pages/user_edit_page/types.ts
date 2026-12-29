export type RoleOpt = { id: string; slug: string; name: string }

export type UserDetail = {
  id: string
  email: string | null
  display_name: string
  locale: string
  status: string
  role_slugs: string[]
  available_roles: RoleOpt[]
}
