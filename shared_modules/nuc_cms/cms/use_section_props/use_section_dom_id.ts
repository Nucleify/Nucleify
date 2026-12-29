import {
  type ComputedRef,
  computed,
  getCurrentInstance,
  onMounted,
  onUpdated,
  useAttrs,
  watch,
} from 'vue'

/**
 * DOM id for scroll rail / observeActiveSection.
 * FrameSections passes unique `anchorId` / `id` + `data-section-id`.
 * Also stamps `data-section-id` on the host root (attrs alone do not, with
 * inheritAttrs: false) so the rail observer can find the panel.
 */
export function useSectionDomId(fallback: string): ComputedRef<string> {
  const attrs = useAttrs()
  const instance = getCurrentInstance()
  const domId = computed(() => {
    const anchor = attrs.anchorId
    if (typeof anchor === 'string' && anchor.trim()) return anchor.trim()
    const id = attrs.id
    if (typeof id === 'string' && id.trim()) return id.trim()
    return fallback
  })

  function stampHost(): void {
    const raw = instance?.proxy?.$el ?? instance?.vnode?.el
    const el = raw as HTMLElement | null | undefined
    if (!el || el.nodeType !== 1) return
    el.id = domId.value
    const sectionId = attrs['data-section-id']
    if (typeof sectionId === 'string' && sectionId.trim()) {
      el.setAttribute('data-section-id', sectionId.trim())
    }
  }

  onMounted(stampHost)
  onUpdated(stampHost)
  watch(domId, stampHost)

  return domId
}
