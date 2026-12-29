import type { WebShareGroup } from '../types'

export function webShareLine(groups: readonly WebShareGroup[]): string {
  return groups.map((group) => group.label).join(' · ')
}
