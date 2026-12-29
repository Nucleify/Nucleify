import { computed, nextTick, onBeforeUnmount, ref } from 'vue'

import { stackReveal } from '../motion'
import type { CopyId } from '../types'

import {
  cmsHomeStack,
  useCmsAttrs,
  useHomeCmsCopy,
  useSectionDomId,
} from '../../../cms/use_section_props'
import { useAutoRotateIndex } from '../../../composables/use_auto_rotate_index'
import { useFrameSectionReveal } from '../../../composables/use_frame_section_reveal'
import { scrollFrameTo } from '../../../utils/frame_scroll/scroll_frame_to'
import {
  hideCopiedTip,
  type NuiTooltipEl,
  showCopiedTip,
} from '../../../utils/nui_tooltip_copy'

export function useStackSection() {
  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, stackReveal)

  const cms = useCmsAttrs()
  const domId = useSectionDomId('stack')
  const copy = useHomeCmsCopy()
  const stack = computed(() => cmsHomeStack(cms))

  const { activeIndex, setHovering, select } = useAutoRotateIndex({
    length: () => stack.value.length,
    intervalMs: 2600,
  })

  const copiedId = ref<CopyId | null>(null)
  let copiedTimer: number | undefined

  const active = computed(
    () => stack.value[activeIndex.value] ?? stack.value[0]!
  )

  const commandRows = computed(() => [
    {
      id: 'web' as const,
      label: copy.value.stackWebLabel,
      text: active.value.command,
    },
    {
      id: 'admin' as const,
      label: copy.value.stackAdminLabel,
      text: active.value.adminCommand,
    },
    {
      id: 'cli' as const,
      label: copy.value.stackCliLabel,
      text: active.value.cliCommand,
    },
  ])

  /** Copy tooltip for a row; looked up in the DOM so the template needs no per-row ref. */
  function copyTip(id: CopyId): NuiTooltipEl | null {
    return (
      rootEl.value?.querySelector<NuiTooltipEl>(
        `nui-tooltip[data-copy-tip="${id}"]`
      ) ?? null
    )
  }

  function onCta(): void {
    scrollFrameTo('clone')
  }

  async function onCopy(id: CopyId, text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      return
    }

    if (copiedTimer) window.clearTimeout(copiedTimer)

    const prev = copiedId.value
    if (prev && prev !== id) {
      const prevTip = copyTip(prev)
      if (prevTip) hideCopiedTip(prevTip)
    }

    copiedId.value = id
    await nextTick()

    const tip = copyTip(id)
    const label = copy.value.stackCopiedLabel || 'Copied!'
    if (tip) showCopiedTip(tip, label)

    copiedTimer = window.setTimeout(() => {
      const activeTip = copyTip(id)
      if (activeTip) hideCopiedTip(activeTip)
      if (copiedId.value === id) copiedId.value = null
      copiedTimer = undefined
    }, 2000)
  }

  onBeforeUnmount(() => {
    if (copiedTimer) window.clearTimeout(copiedTimer)
  })

  return {
    rootEl,
    domId,
    copy,
    stack,
    activeIndex,
    setHovering,
    select,
    copiedId,
    active,
    commandRows,
    onCta,
    onCopy,
  }
}
