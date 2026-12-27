import { computed, nextTick, ref } from 'vue'

import { packageManagers } from './constants'
import { cloneReveal } from './motion'

import { useHomeCmsCopy, useSectionDomId } from '../../cms/use_section_props'
import { useFrameSectionReveal } from '../../composables/use_frame_section_reveal'

export function useCloneSection() {
  const domId = useSectionDomId('clone')

  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, cloneReveal)

  const copy = useHomeCmsCopy()
  const activePm = ref(0)
  const termKey = ref(0)
  const termEnter = ref(false)
  const active = computed(
    () => packageManagers[activePm.value] ?? packageManagers[0]!
  )

  function selectPm(index: number): void {
    if (index === activePm.value) return
    activePm.value = index
    termKey.value += 1
    termEnter.value = false
    void nextTick(() => {
      termEnter.value = true
    })
  }

  function goCli(): void {
    window.location.assign(copy.value.cliHref || 'https://cli.nucleify.io')
  }

  return {
    domId,
    rootEl,
    copy,
    activePm,
    termKey,
    termEnter,
    active,
    selectPm,
    goCli,
  }
}
