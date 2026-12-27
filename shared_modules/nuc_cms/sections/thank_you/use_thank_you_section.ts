import { useRoute } from 'nuxt/app'
import { computed } from 'vue'

import { THANK_YOU_SECTION_DEFAULTS } from '../../cms/defaults/marketing_props'
import {
  useCmsAttrs,
  useHomeCmsCopy,
  useSectionDomId,
} from '../../cms/use_section_props'
import { useCubeVisibility } from '../../composables/use_breakpoint_panel'
import { useHoloCubeFocus } from '../../composables/use_holo_cube_focus'
import { holoCubeFaces } from '../../utils/holo_cube_faces'

export function useThankYouSection() {
  const cms = useCmsAttrs()
  const domId = useSectionDomId('thanks')
  const copy = useHomeCmsCopy()
  const route = useRoute()
  const lang = computed(() => String(route.params.lang || 'en'))

  const { showAnyCube, cubeClasses } = useCubeVisibility(
    () => cms.showCube,
    THANK_YOU_SECTION_DEFAULTS['section.thank_you'].showCube
  )

  const faces = computed(() =>
    holoCubeFaces({
      ui: copy.value.coreLaneUi,
      sdk: copy.value.coreLaneSdk,
      data: copy.value.coreLaneData,
    })
  )

  const { focusId, paused, onFocus } = useHoloCubeFocus({ intervalMs: 4200 })

  return {
    domId,
    copy,
    lang,
    showAnyCube,
    cubeClasses,
    faces,
    focusId,
    paused,
    onFocus,
  }
}
