import type { Ref } from 'vue'

export {}

declare global {
  type ObjectType = Record<string, unknown> | undefined

  /** Entity slug or built-in object name (activity, user, …). */
  type ObjectNameType = string

  type SiteType = string

  type SelectedObjectType = Ref<ObjectType>
}
