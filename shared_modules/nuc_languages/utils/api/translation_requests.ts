import { batchUpdateTranslations } from './batch_update_translations'
import { TRANSLATIONS_URL } from './constants'
import { getTranslationCategories } from './get_translation_categories'
import { getTranslationsPage } from './get_translations_page'
import { updateTranslationValue } from './update_translation_value'

import type { CloseDialogType } from '../../../nuc_api/types/request'
import { apiSuccess } from '../../../nuc_api/utils/api_success'
import { createEntityRequests } from '../../../nuc_api/utils/entity_requests'
import { createRequestState } from '../../../nuc_api/utils/entity_state'
import type { UseLoadingInterface } from '../../../nuc_globals/loading/types/loading/interfaces'
import { useLoading } from '../../../nuc_globals/loading/utils/use_loading'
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
