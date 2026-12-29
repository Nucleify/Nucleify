import { useAttrs } from 'vue'

/** Flat CMS props from layout `v-bind` — pair with `defineOptions({ inheritAttrs: false })`. */
export function useCmsAttrs(): Record<string, unknown> {
  return useAttrs() as Record<string, unknown>
}
