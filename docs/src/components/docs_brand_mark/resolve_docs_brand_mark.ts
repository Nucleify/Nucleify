import type { DocsBrandMarkProps } from './types'

export function resolveDocsBrandMark({
  class: className = 'docs-brand-logo',
  width = 32,
  height = 32,
}: DocsBrandMarkProps) {
  return { className, width, height }
}
