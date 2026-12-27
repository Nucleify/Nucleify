import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { AdminAction } from '../../../../types/actions'
import type { Ctx, OverflowMenuProps } from '../types'
import { onDocClick as onDocClickUtil } from './on_doc_click'
import { onPick as onPickUtil } from './on_pick'

export function useOverflowMenu(props: OverflowMenuProps) {
  const defaultText = computed(() => {
    if (props.icon === 'options') return 'Options'
    if (props.icon === 'more') return 'More'
    return props.label
  })

  const open = ref(false)
  const root = ref<HTMLElement | null>(null)

  const ctx: Ctx = {
    props,
    defaultText,
    open,
    root,
    onDocClick,
    onPick,
  }

  function onDocClick(event: MouseEvent) {
    return onDocClickUtil(ctx, event)
  }

  async function onPick(action: AdminAction) {
    return onPickUtil(ctx, action)
  }

  onMounted(() => document.addEventListener('click', onDocClick, true))

  onBeforeUnmount(() => document.removeEventListener('click', onDocClick, true))

  return { defaultText, open, root, onPick }
}
