'use client'
import type { AppFramework } from '../app_framework'
import { assertAppFramework } from '../app_framework'

import { useState } from 'react'
import type { EntityScalarState } from '../../types/entity/interfaces.react'

export function createEntityScalarState<T>(
  framework: AppFramework,
  initial: T
): EntityScalarState<T> {
  assertAppFramework(framework, 'next')

  const [value, setValue] = useState(initial)

  return {
    value,
    setValue,
  }
}
