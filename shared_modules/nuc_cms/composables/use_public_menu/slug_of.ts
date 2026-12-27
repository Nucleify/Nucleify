import { type ComputedRef, type Ref, unref } from 'vue'

export function slugOf(
  value: Ref<string> | ComputedRef<string> | string
): string {
  return typeof value === 'string' ? value : unref(value)
}
