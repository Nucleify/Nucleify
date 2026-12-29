import { ref } from 'vue'

import type { RequestState } from '../types/entity'

export function createRequestState<T>(): RequestState<T> {
  const results = ref<T[]>([])
  const createdLastWeek = ref(0)

  return {
    results: results as RequestState<T>['results'],
    createdLastWeek,
    setResults: (items) => {
      results.value = items
    },
    setCreatedLastWeek: (count) => {
      createdLastWeek.value = count
    },
  }
}
