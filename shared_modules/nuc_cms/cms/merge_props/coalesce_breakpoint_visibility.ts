import { coalesceBoolean } from './coalesce_boolean'
import { isPlainObject } from './is_plain_object'
import type { BreakpointVisibility } from './types'

/**
 * Resolve CMS breakpoint visibility.
 * Legacy `true` → `fallback`; legacy `false` → all off; missing keys keep `fallback`.
 */
export function coalesceBreakpointVisibility(
  override: unknown,
  fallback: BreakpointVisibility
): BreakpointVisibility {
  if (override === true) return { ...fallback }
  if (override === false) {
    return { mobile: false, tablet: false, desktop: false }
  }
  if (!isPlainObject(override)) return { ...fallback }
  return {
    mobile: coalesceBoolean(override.mobile, fallback.mobile),
    tablet: coalesceBoolean(override.tablet, fallback.tablet),
    desktop: coalesceBoolean(override.desktop, fallback.desktop),
  }
}
