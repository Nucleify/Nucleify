import { type ComputedRef, type Ref, unref } from 'vue'

export function slugOf(
  slug: Ref<string> | ComputedRef<string> | string
): string {
  return typeof slug === 'string' ? slug : unref(slug)
}
