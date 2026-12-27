import { FOOTER_SEPARATOR_OPTIONS } from './constants'
import type { FooterSeparatorId } from './types'

export function footerSeparatorSample(id: FooterSeparatorId): string {
  return FOOTER_SEPARATOR_OPTIONS.find((row) => row.value === id)?.sample ?? '·'
}
