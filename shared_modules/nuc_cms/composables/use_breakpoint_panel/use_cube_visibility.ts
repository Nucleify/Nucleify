import { computed, type MaybeRefOrGetter, toValue } from 'vue'

import type { BreakpointVisibility } from '../../cms/merge_props'
import {
  anyBreakpointOn,
  breakpointShowClasses,
  resolveBreakpointVisibility,
} from '../../utils/breakpoint_panel'

/** Cube-only visibility (thank-you, etc.). */
export function useCubeVisibility(
  raw: MaybeRefOrGetter<unknown>,
  fallback: BreakpointVisibility
) {
  const showCube = computed(() =>
    resolveBreakpointVisibility(toValue(raw), fallback)
  )
  const showAnyCube = computed(() => anyBreakpointOn(showCube.value))
  const cubeClasses = computed(() =>
    breakpointShowClasses('cube', showCube.value)
  )
  return { showCube, showAnyCube, cubeClasses }
}
