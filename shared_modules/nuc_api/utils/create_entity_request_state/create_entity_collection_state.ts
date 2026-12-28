import { ref } from 'vue'

import type { AppFramework } from '../app_framework'
import { assertAppFramework } from '../app_framework'

import type { EntityCollectionState } from '../../types/entity/interfaces'

export function createEntityCollectionState<T>(
  framework: AppFramework
): EntityCollectionState<T> {
  assertAppFramework(framework, 'nuxt')

  const items = ref<T[]>([])

  return {
    items: items as EntityCollectionState<T>['items'],
    setItems: (value) => {
      items.value = value
    },
  }
}
