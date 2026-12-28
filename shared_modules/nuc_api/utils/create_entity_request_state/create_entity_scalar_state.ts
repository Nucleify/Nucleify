import { ref } from 'vue'

import type { AppFramework } from '../app_framework'
import { assertAppFramework } from '../app_framework'

import type { EntityScalarState } from '../../types/entity/interfaces'

export function createEntityScalarState<T>(
  framework: AppFramework,
  initial: T
): EntityScalarState<T> {
  assertAppFramework(framework, 'nuxt')

  const value = ref(initial)

  return {
    value: value as EntityScalarState<T>['value'],
    setValue: (next) => {
      value.value = next
    },
  }
}
