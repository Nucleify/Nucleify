import type { BreakpointVisibility } from '../../cms/merge_props'
import { coalesceBreakpointVisibility } from '../../cms/merge_props'

export function resolveBreakpointVisibility(
  raw: unknown,
  fallback: BreakpointVisibility
): BreakpointVisibility {
  return coalesceBreakpointVisibility(raw, fallback)
}
