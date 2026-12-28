import { ref } from 'vue'

import type { AppFramework } from '../app_framework'
import { assertAppFramework } from '../app_framework'

import type { EntityRequestState } from '../../types/entity/interfaces'

export function createEntityRequestState<T>(
  framework: AppFramework
): EntityRequestState<T> {
  assertAppFramework(framework, 'nuxt')

  const results = ref<T[]>([])
  const createdLastWeek = ref(0)

  return {
    results: results as EntityRequestState<T>['results'],
    createdLastWeek,
    setResults: (items) => {
      results.value = items
    },
    setCreatedLastWeek: (count) => {
      createdLastWeek.value = count
    },
  }
}
