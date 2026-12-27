import { SECTION_ANCHOR_BY_TYPE } from './constants'

export function resolveSectionAnchor(
  type: string,
  props?: Record<string, unknown> | null
): string | undefined {
  const fromProps =
    props && typeof props.anchorId === 'string' ? props.anchorId.trim() : ''
  if (fromProps) return fromProps
  return SECTION_ANCHOR_BY_TYPE[type]
}
