import type { EntityCountResultsType, EntityResultsType } from './variables'

import type { AuthFormSetFields } from '../auth/variables'

export type EntityRequestState<T> = {
  results: EntityResultsType<T>
  createdLastWeek: EntityCountResultsType
  setResults: (items: T[]) => void
  setCreatedLastWeek: (count: number) => void
}

export type EntityCollectionState<T> = {
  items: EntityResultsType<T>
  setItems: (items: T[]) => void
}

export type EntityScalarState<T> = {
  value: T
  setValue: AuthFormSetFields<T>
}
