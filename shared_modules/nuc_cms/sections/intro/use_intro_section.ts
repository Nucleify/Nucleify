import { computed } from 'vue'

import type { NucHomeModuleLaneId } from '../../cms/defaults/content/home'
import { homePlayHref } from '../../cms/defaults/content/home'
import { NUC_INVESTOR_GLANCE } from '../../cms/defaults/content/investor'
import { coalesceArray, coalesceStringFields } from '../../cms/merge_props'
import {
  DEFAULT_SHOW_CUBE,
  DEFAULT_SHOW_GLANCE,
  useBreakpointPanel,
  useCmsAttrs,
  useHoloCubeFocus,
  useInvestorCmsCopy,
  useSectionDomId,
} from '../../cms/use_section_props'
import { scrollFrameTo } from '../../utils/frame_scroll/scroll_frame_to'

export function useIntroSection() {
  const cms = useCmsAttrs()
  const domId = useSectionDomId('intro')
  const copy = useInvestorCmsCopy()
  const brandChars = computed(() => [...(copy.value.brand || 'Nucleify')])
  const glance = computed(() =>
    coalesceStringFields(cms.glance, { ...NUC_INVESTOR_GLANCE })
  )
  const playHref = computed(() => copy.value.playgroundHref || homePlayHref())

  const faces = coalesceArray(cms.cubeFaces, [
    { id: 'ui', label: 'Product' },
    { id: 'sdk', label: 'Nucleus' },
    { id: 'data', label: 'Capital' },
  ]) as { id: NucHomeModuleLaneId; label: string }[]

  const { showAnyCube, showAnyGlance, showAnyPanel, panelClasses } =
    useBreakpointPanel(
      () => cms.showCube,
      () => cms.showGlance,
      DEFAULT_SHOW_CUBE,
      DEFAULT_SHOW_GLANCE
    )

  const { focusId, hovering, onFocus } = useHoloCubeFocus({
    pauseOnFocus: false,
  })

  function onContact(): void {
    scrollFrameTo('ask')
  }

  function onThesis(): void {
    scrollFrameTo('thesis')
  }

  return {
    domId,
    copy,
    brandChars,
    glance,
    playHref,
    faces,
    showAnyCube,
    showAnyGlance,
    showAnyPanel,
    panelClasses,
    focusId,
    hovering,
    onFocus,
    onContact,
    onThesis,
  }
}
