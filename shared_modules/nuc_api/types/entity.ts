import type { Ref } from 'vue'

import type { ActionType, CloseDialogType } from './request'

export interface EntityFieldInterface {
  name: string
  label: string
  type: string
}

export interface UseFieldsInterface<TField = EntityFieldInterface> {
  createAndEditFields: readonly TField[]
  showFields: readonly { name?: string; key: string; label: string }[]
}

export type EntityCountResultsType = Ref<number | undefined>
export type EntityResultsType<T> = Ref<T[] | undefined>

export type RequestState<T> = {
  results: EntityResultsType<T>
  createdLastWeek: EntityCountResultsType
  setResults: (items: T[]) => void
  setCreatedLastWeek: (count: number) => void
}

export type EntityRequestsOptions<T extends { id?: number }> = {
  baseUrl: string
  close?: CloseDialogType
  apiSuccess: (
    response: T,
    getData: () => Promise<void>,
    close: CloseDialogType | undefined,
    action: ActionType
  ) => void
  setResults: (response: T[]) => void
  setCreatedLastWeek?: (count: number) => void
  setLoading?: (loading: boolean) => void
  mapStoreData?: (data: T) => T | Record<string, unknown>
  includeCount?: boolean
  includeStore?: boolean
  includeEdit?: boolean
  includeDelete?: boolean
}

export type EntityRequests<T extends { id?: number }> = {
  getAll: (showLoading?: boolean) => Promise<void>
  getCountByCreatedLastWeek: (showLoading?: boolean) => Promise<void>
  store: (data: T, getData: () => Promise<void>) => Promise<void>
  edit: (data: T, getData: () => Promise<void>) => Promise<void>
  remove: (id: number, getData: () => Promise<void>) => Promise<void>
}
