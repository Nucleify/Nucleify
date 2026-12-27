import { computed, ref } from 'vue'

import { surfaceReveal } from './motion'

import { NUC_INVESTOR_SURFACE } from '../../cms/defaults/content/investor'
import { coalesceArray } from '../../cms/merge_props'
import {
  useCmsAttrs,
  useInvestorCmsCopy,
  useSectionDomId,
} from '../../cms/use_section_props'
import { useFrameSectionReveal } from '../../composables/use_frame_section_reveal'
import { rovingTabKeydown } from '../../utils/roving_tab_keydown'

export function useSurfaceSection() {
  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, surfaceReveal)

  const cms = useCmsAttrs()
  const domId = useSectionDomId('surface')
  const copy = useInvestorCmsCopy()
  const surface = coalesceArray(
    cms.items,
    NUC_INVESTOR_SURFACE
  ) as (typeof NUC_INVESTOR_SURFACE)[number][]
  const activeId = ref(surface[0]!.id)

  const activeIndex = computed(() =>
    Math.max(
      0,
      surface.findIndex((item) => item.id === activeId.value)
    )
  )

  const active = computed(
    () => surface.find((item) => item.id === activeId.value) ?? surface[0]!
  )

  function onTabKey(event: KeyboardEvent): void {
    rovingTabKeydown(event, surface.length, (next) => {
      const item = surface[next]
      if (!item) return
      activeId.value = item.id
      document.getElementById(`nuc-surface-tab-${item.id}`)?.focus()
    })
  }

  return {
    rootEl,
    domId,
    copy,
    surface,
    activeId,
    activeIndex,
    active,
    onTabKey,
  }
}
