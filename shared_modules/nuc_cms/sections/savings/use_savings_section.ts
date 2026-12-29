import { computed, ref } from 'vue'

import { FACT_ICONS } from './constants'
import { savingsReveal } from './motion'

import { NUC_INVESTOR_SAVINGS } from '../../cms/defaults/content/investor'
import { coalesceArray } from '../../cms/merge_props'
import {
  useCmsAttrs,
  useInvestorCmsCopy,
  useSectionDomId,
} from '../../cms/use_section_props'
import { useFrameSectionReveal } from '../../composables/use_frame_section_reveal'
import { scrollFrameTo } from '../../utils/frame_scroll/scroll_frame_to'

export function useSavingsSection() {
  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, savingsReveal)

  const cms = useCmsAttrs()
  const domId = useSectionDomId('savings')
  const copy = useInvestorCmsCopy()
  const support = computed(() =>
    typeof cms.savingsSupport === 'string'
      ? cms.savingsSupport
      : copy.value.savingsSupport
  )
  const rail = coalesceArray(
    cms.items,
    NUC_INVESTOR_SAVINGS
  ) as (typeof NUC_INVESTOR_SAVINGS)[number][]

  function iconFor(id: string): string {
    return FACT_ICONS[id] ?? 'mdi:circle-outline'
  }

  function go(): void {
    scrollFrameTo('wedge')
  }

  return { rootEl, domId, copy, support, rail, iconFor, go }
}
