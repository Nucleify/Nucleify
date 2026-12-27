import { ref } from 'vue'

import { wedgeReveal } from './motion'

import { NUC_INVESTOR_WEDGE } from '../../cms/defaults/content/investor'
import { coalesceArray } from '../../cms/merge_props'
import {
  useCmsAttrs,
  useInvestorCmsCopy,
  useSectionDomId,
} from '../../cms/use_section_props'
import { useFrameSectionReveal } from '../../composables/use_frame_section_reveal'

export function useWedgeSection() {
  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, wedgeReveal)

  const cms = useCmsAttrs()
  const domId = useSectionDomId('wedge')
  const copy = useInvestorCmsCopy()
  const wedge = coalesceArray(
    cms.items,
    NUC_INVESTOR_WEDGE
  ) as unknown as typeof NUC_INVESTOR_WEDGE

  return { rootEl, domId, copy, wedge }
}
