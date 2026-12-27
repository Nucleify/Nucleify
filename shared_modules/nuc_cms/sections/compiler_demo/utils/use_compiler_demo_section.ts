import { useRoute } from 'nuxt/app'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { ROTATE_MS } from '../constants'
import { compilerReveal } from '../motion'

import { homeDocsHref } from '../../../cms/defaults/content/home'
import {
  cmsHomeCompilerNodes,
  useCmsAttrs,
  useHomeCmsCopy,
  useSectionDomId,
} from '../../../cms/use_section_props'
import { useFrameSectionReveal } from '../../../composables/use_frame_section_reveal'
import { isAutomatedAudit } from '../../../utils/is_lab'

export function useCompilerDemoSection() {
  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, compilerReveal)

  const cms = useCmsAttrs()
  const domId = useSectionDomId('compiler')
  const copy = useHomeCmsCopy()
  const nodes = computed(() => cmsHomeCompilerNodes(cms))
  const route = useRoute()
  const lang = computed(() => (route.params.lang as string) || 'en')
  const docsHref = computed(() => homeDocsHref(lang.value, 'compiler'))
  const activeId = ref('')
  const hovering = ref(false)

  const active = computed(() => {
    const list = nodes.value
    return list.find((n) => n.id === activeId.value) ?? list[0]!
  })

  /** Tallest emit snippet — pad shorter shells so the card height stays put. */
  const maxLines = computed(() =>
    nodes.value.reduce((max, node) => Math.max(max, node.snippet.length), 0)
  )

  const displayLines = computed(() => {
    const lines = active.value.snippet
    const pad = maxLines.value - lines.length
    if (pad <= 0) return lines
    return [...lines, ...Array.from({ length: pad }, () => '')]
  })

  let timer: number | undefined
  let rotateEnabled = false

  function clearRotateTimer(): void {
    if (timer) {
      window.clearInterval(timer)
      timer = undefined
    }
  }

  function startRotateTimer(): void {
    clearRotateTimer()
    if (!rotateEnabled) return
    timer = window.setInterval(tick, ROTATE_MS)
  }

  function select(id: string, resetClock = false): void {
    activeId.value = id
    if (resetClock) startRotateTimer()
  }

  function tick(): void {
    if (hovering.value) return
    const list = nodes.value
    if (list.length === 0) return
    const idx = list.findIndex((n) => n.id === activeId.value)
    const next = list[(idx + 1) % list.length]
    if (next) activeId.value = next.id
  }

  onMounted(() => {
    activeId.value = nodes.value[0]?.id ?? ''
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      isAutomatedAudit()
    )
      return
    rotateEnabled = true
    startRotateTimer()
  })

  onBeforeUnmount(() => {
    rotateEnabled = false
    clearRotateTimer()
  })

  return {
    rootEl,
    domId,
    copy,
    nodes,
    docsHref,
    hovering,
    active,
    maxLines,
    displayLines,
    select,
  }
}
