import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { createPulseScalePlayer } from './create_pulse_scale_player'
import { pulseReveal } from '../motion'

import {
  cmsHomePulseShells,
  useCmsAttrs,
  useHomeCmsCopy,
  useSectionDomId,
} from '../../../cms/use_section_props'
import { useFrameSectionReveal } from '../../../composables/use_frame_section_reveal'
import { scrollFrameTo } from '../../../utils/frame_scroll/scroll_frame_to'
import { isAutomatedAudit } from '../../../utils/is_lab'

export function usePulseSection() {
  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, pulseReveal)

  const cms = useCmsAttrs()
  const domId = useSectionDomId('pulse')
  const copy = useHomeCmsCopy()
  const shells = computed(() => cmsHomePulseShells(cms))
  const maxShells = computed(() => Math.max(shells.value.length, 1))

  const stageEl = ref<HTMLElement | null>(null)
  const shellsActive = ref(0)
  const showStatus = ref(false)
  const isScaling = ref(false)

  const traditionalCost = computed(() => Math.max(shellsActive.value, 0))
  const nucleifyCost = computed(() => (shellsActive.value > 0 ? 1 : 0))
  const traditionalWidth = computed(
    () => `${(traditionalCost.value / maxShells.value) * 100}%`
  )
  const nucleifyWidth = computed(
    () => `${(nucleifyCost.value / maxShells.value) * 100}%`
  )

  let player: ReturnType<typeof createPulseScalePlayer> | undefined
  let observer: IntersectionObserver | undefined

  function onCta(): void {
    scrollFrameTo('start')
  }

  onMounted(() => {
    player = createPulseScalePlayer({
      shellCount: maxShells.value,
      prefersReducedMotion: () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        isAutomatedAudit(),
      apply: (state) => {
        shellsActive.value = state.shellsActive
        showStatus.value = state.showStatus
        isScaling.value = !state.showStatus
      },
    })

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      isAutomatedAudit()
    ) {
      player.start()
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry || !player) return
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          player.start()
        } else if (entry.intersectionRatio <= 0.12) {
          player.stop()
        }
      },
      { threshold: [0, 0.12, 0.35, 0.6] }
    )

    if (stageEl.value) observer.observe(stageEl.value)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    player?.stop()
  })

  return {
    rootEl,
    domId,
    copy,
    shells,
    stageEl,
    shellsActive,
    showStatus,
    isScaling,
    traditionalCost,
    nucleifyCost,
    traditionalWidth,
    nucleifyWidth,
    onCta,
  }
}
