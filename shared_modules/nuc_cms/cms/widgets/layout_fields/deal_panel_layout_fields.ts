import { breakpointVisibilityFields } from './breakpoint_visibility_fields'

import {
  DEFAULT_SHOW_CUBE,
  DEFAULT_SHOW_GLANCE,
} from '../../../utils/breakpoint_panel'
import type { FieldConfig } from '../../fields/types'
import type { BreakpointVisibility } from '../../merge_props'

/**
 * Cube + glance breakpoint knobs — same Layout fields on every panel section.
 */
export function dealPanelLayoutFields(
  cubeDefaults: BreakpointVisibility = DEFAULT_SHOW_CUBE,
  glanceDefaults: BreakpointVisibility = DEFAULT_SHOW_GLANCE
): FieldConfig[] {
  return [
    breakpointVisibilityFields(
      'showCube',
      'Show cube',
      cubeDefaults,
      'Holo cube in the side panel'
    ),
    breakpointVisibilityFields(
      'showGlance',
      'Show glance plate',
      glanceDefaults,
      'Readout text and module picks beside / under the cube'
    ),
  ]
}
