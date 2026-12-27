import { componentsByType } from './state'

export function isKnownCmsSection(type: string): boolean {
  return componentsByType.has(type)
}
