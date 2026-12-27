import { computed } from 'vue'

import { homeCliHref, homePlayHref } from '../../../cms/defaults/content/home'
import {
  cmsHomeModules,
  DEFAULT_SHOW_CUBE_HOME,
  DEFAULT_SHOW_GLANCE_HOME,
  useBreakpointPanel,
  useCmsAttrs,
  useHomeCmsCopy,
  useSectionDomId,
} from '../../../cms/use_section_props'

export function useHeroSection() {
  const cms = useCmsAttrs()
  const domId = useSectionDomId('intro')
  const copy = useHomeCmsCopy()
  const modules = computed(() => cmsHomeModules(cms))
  const brandChars = computed(() => [...(copy.value.brand || 'Nucleify')])
  const playHref = computed(() => copy.value.playgroundHref || homePlayHref())
  const cliHref = computed(() => copy.value.cliHref || homeCliHref())

  const { showCube, showGlance, showAnyPanel, panelClasses, layoutClasses } =
    useBreakpointPanel(
      () => cms.showCube,
      () => cms.showGlance,
      DEFAULT_SHOW_CUBE_HOME,
      DEFAULT_SHOW_GLANCE_HOME
    )

  return {
    domId,
    copy,
    modules,
    brandChars,
    playHref,
    cliHref,
    showCube,
    showGlance,
    showAnyPanel,
    panelClasses,
    layoutClasses,
  }
}
