import { navigateTo } from '#imports'
import { computed } from 'vue'
import type { Action } from '@admin'
import type { TopbarEmit, TopbarProps } from './types'

export function useTopbar(props: TopbarProps, emit: TopbarEmit) {
  const userActions = computed((): Action[] => {
    const actions: Action[] = []
    if (props.accountTo) {
      actions.push({
        id: 'account',
        label: 'Account settings',
        onClick: async () => {
          await navigateTo(props.accountTo)
        },
      })
    }
    actions.push({
      id: 'sign-out',
      label: 'Sign out',
      danger: true,
      onClick: () => emit('sign-out'),
    })
    return actions
  })

  return { userActions }
}
