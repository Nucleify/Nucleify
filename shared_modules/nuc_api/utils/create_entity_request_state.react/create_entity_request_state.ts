'use client'
import type { AppFramework } from '../app_framework'
import { assertAppFramework } from '../app_framework'

import { useState } from 'react'
import type { EntityRequestState } from '../../types/entity/interfaces.react'

export function createEntityRequestState<T>(
  framework: AppFramework
): EntityRequestState<T> {
  assertAppFramework(framework, 'next')

  const [results, setResults] = useState<T[]>([])
  const [createdLastWeek, setCreatedLastWeek] = useState<number>(0)

  return {
    results,
    createdLastWeek,
    setResults,
    setCreatedLastWeek,
  }
}
