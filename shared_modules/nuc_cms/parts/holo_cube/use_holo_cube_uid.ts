import { useId } from 'vue'

export function useHoloCubeUid(): string {
  return `h${useId().replace(/[^a-zA-Z0-9]/g, '')}`
}
