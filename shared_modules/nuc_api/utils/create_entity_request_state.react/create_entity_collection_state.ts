'use client'
import type { AppFramework } from '../app_framework'
import { assertAppFramework } from '../app_framework'

import { useState } from 'react'
import type { EntityCollectionState } from '../../types/entity/interfaces.react'

export function createEntityCollectionState<T>(
  framework: AppFramework
): EntityCollectionState<T> {
  assertAppFramework(framework, 'next')

  const [items, setItems] = useState<T[]>([])

  return {
    items,
    setItems,
  }
}
