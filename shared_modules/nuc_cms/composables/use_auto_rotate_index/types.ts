import type { MaybeRefOrGetter } from 'vue'

export type Options = {
  length: MaybeRefOrGetter<number>
  intervalMs: number
  respectReducedMotion?: boolean
}
