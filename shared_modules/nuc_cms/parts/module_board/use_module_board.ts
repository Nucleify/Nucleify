import { computed, ref, watch } from 'vue'

import type { ModuleBoardProps } from './types'

import {
  NUC_HOME_COPY,
  NUC_HOME_MODULES,
  type NucHomeModule,
  type NucHomeModuleLaneId,
} from '../../cms/defaults/content/home'
import { coalesceArray, coalesceString } from '../../cms/merge_props'
import { useAutoRotateIndex } from '../../composables/use_auto_rotate_index'
import { useBreakpointPanel } from '../../composables/use_breakpoint_panel'
import {
  DEFAULT_SHOW_CUBE_HOME,
  DEFAULT_SHOW_GLANCE_HOME,
} from '../../utils/breakpoint_panel'
import { holoCubeFaces } from '../../utils/holo_cube_faces'

export function useModuleBoard(props: ModuleBoardProps) {
  const moduleList = computed(
    () => coalesceArray(props.modules, NUC_HOME_MODULES) as NucHomeModule[]
  )

  const liveLabel = computed(() =>
    coalesceString(props.coreLive, NUC_HOME_COPY.coreLive)
  )

  const { showAnyCube, showAnyGlance, visibilityClasses } = useBreakpointPanel(
    () => props.showCube,
    () => props.showGlance,
    DEFAULT_SHOW_CUBE_HOME,
    DEFAULT_SHOW_GLANCE_HOME
  )

  const { activeIndex, paused, hovering, setHovering, select } =
    useAutoRotateIndex({
      length: () => moduleList.value.length,
      intervalMs: 4800,
    })

  const focusId = ref<NucHomeModuleLaneId>('sdk')

  const active = computed(
    () => moduleList.value[activeIndex.value] ?? moduleList.value[0]!
  )
  const focused = computed(
    () =>
      active.value.lanes.find(
        (lane: { id: NucHomeModuleLaneId }) => lane.id === focusId.value
      ) ?? active.value.lanes[0]!
  )

  const faceMeta = computed(() =>
    holoCubeFaces({
      sdk: coalesceString(
        props.coreLaneSdk ?? props.laneSdk,
        NUC_HOME_COPY.coreLaneSdk
      ),
      data: coalesceString(
        props.coreLaneData ?? props.laneData,
        NUC_HOME_COPY.coreLaneData
      ),
      ui: coalesceString(
        props.coreLaneUi ?? props.laneUi,
        NUC_HOME_COPY.coreLaneUi
      ),
    })
  )

  function shortName(name: string): string {
    return name.replace(/^nuc_/, '')
  }

  function laneHint(path: string): string {
    const parts = path.replace(/^shared_modules\//, '').split('/')
    return parts[0] ?? path
  }

  function focusLane(id: NucHomeModuleLaneId): void {
    focusId.value = id
    paused.value = true
  }

  watch(
    () => active.value.id,
    () => {
      focusId.value = 'sdk'
    }
  )

  return {
    moduleList,
    liveLabel,
    showAnyCube,
    showAnyGlance,
    visibilityClasses,
    activeIndex,
    paused,
    hovering,
    setHovering,
    select,
    focusId,
    active,
    focused,
    faceMeta,
    shortName,
    laneHint,
    focusLane,
  }
}
