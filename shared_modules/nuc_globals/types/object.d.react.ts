export {}

declare global {
  type ObjectType = Record<string, unknown> | undefined

  type ObjectNameType = string

  type SiteType = string

  type SelectedObjectType = ObjectType
}
