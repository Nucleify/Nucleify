import { PITCH_TYPES } from './constants'
import type { FrameVariant } from './types'

import type { PageSection } from '../../cms/validate_layout'

export function resolveFrameVariant(
  sections: readonly PageSection[],
  variant: FrameVariant
): 'product' | 'pitch' | 'thankYou' {
  if (variant === 'product' || variant === 'pitch' || variant === 'thankYou') {
    return variant
  }
  const onlyThankYou =
    sections.length > 0 && sections.every((s) => s.type === 'section.thank_you')
  if (onlyThankYou) return 'thankYou'
  const hasPitch = sections.some((s) => PITCH_TYPES.has(s.type))
  const hasProduct = sections.some((s) => !PITCH_TYPES.has(s.type))
  if (hasPitch && !hasProduct) return 'pitch'
  return 'product'
}
