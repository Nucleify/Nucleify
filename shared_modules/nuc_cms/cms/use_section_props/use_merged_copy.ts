import { type ComputedRef, computed } from 'vue'

import { mergeCopyBag } from '../merge_props'

/** Vue-friendly merge of string copy keys from flat CMS props. */
export function useMergedCopy<T extends Record<string, string>>(
  defaults: T,
  props: Record<string, unknown>,
  keys: (keyof T & string)[]
): ComputedRef<T> {
  return computed(() => mergeCopyBag(defaults, props, keys))
}
