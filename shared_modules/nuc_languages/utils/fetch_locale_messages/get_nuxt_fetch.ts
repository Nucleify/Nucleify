import type { NuxtFetch } from './types'

export function getNuxtFetch(): NuxtFetch | undefined {
  return (globalThis as { $fetch?: NuxtFetch }).$fetch
}
