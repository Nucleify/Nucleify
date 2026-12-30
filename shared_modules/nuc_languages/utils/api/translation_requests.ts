import type { CloseDialogType, UseLoadingInterface } from '@shared_modules'
import {
  apiSuccess,
  createEntityRequests,
  createRequestState,
  useLoading,
} from '@shared_modules'

import { batchUpdateTranslations } from './batch_update_translations'
import { TRANSLATIONS_URL } from './constants'
import { getTranslationCategories } from './get_translation_categories'
import { getTranslationsPage } from './get_translations_page'
import { updateTranslationValue } from './update_translation_value'

import type { NucTranslationRequestsInterface } from '../../types/api/translation/interfaces'
import type { NucTranslationObjectInterface } from '../../types/object/translation/interfaces'

export function translationRequests(
  close?: CloseDialogType
): NucTranslationRequestsInterface {
  const { results, setResults } =
    createRequestState<NucTranslationObjectInterface>()

  const { loading, setLoading }: UseLoadingInterface = useLoading()

  const { getAll, store, edit, remove } =
    createEntityRequests<NucTranslationObjectInterface>({
      baseUrl: TRANSLATIONS_URL,
      close,
      apiSuccess,
      includeCount: false,
      setResults,
      setLoading,
    })

  return {
    results,
    loading,
    getAllTranslations: getAll,
    storeTranslation: store,
    editTranslation: edit,
    deleteTranslation: remove,
    getTranslationCategories,
    getTranslationsPage,
    updateTranslationValue,
    batchUpdateTranslations,
  }
}
