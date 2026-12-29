import { computed } from 'vue'
import type { AdminAction } from '../../../types/actions'
import type { DocumentHeaderEmit, DocumentHeaderProps } from './types'

export function useDocumentHeader(
  props: DocumentHeaderProps,
  emit: DocumentHeaderEmit
) {
  const savedMeta = computed(() => {
    if (props.dirty) return 'Unsaved changes'
    if (props.savedAt) return `Saved ${props.savedAt}`
    return ''
  })

  const secondaryActions = computed((): AdminAction[] => {
    const actions: AdminAction[] = [
      {
        id: 'preview',
        label: 'Preview',
        variant: 'outlined',
        disabled: props.previewDisabled,
        onClick: () => emit('preview'),
      },
      {
        id: 'draft',
        label: props.draftLabel ?? '',
        variant: 'outlined',
        disabled: props.draftDisabled,
        onClick: () => emit('save-draft'),
      },
    ]
    if (props.showUnpublish) {
      actions.push({
        id: 'unpublish',
        label: 'Unpublish',
        variant: 'outlined',
        disabled: props.unpublishDisabled,
        onClick: () => emit('unpublish'),
      })
    }
    return actions
  })

  const primaryActions = computed((): AdminAction[] => [
    {
      id: 'publish',
      label: props.publishLabel ?? '',
      variant: 'filled',
      disabled: props.publishDisabled,
      onClick: () => emit('publish'),
    },
  ])

  const moreActions = computed(() => props.more)

  return { savedMeta, secondaryActions, primaryActions, moreActions }
}
