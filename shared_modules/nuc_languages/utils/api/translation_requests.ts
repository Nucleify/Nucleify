import { batchUpdateTranslations } from './batch_update_translations'
import { TRANSLATIONS_URL } from './constants'
import { getTranslationCategories } from './get_translation_categories'
import { getTranslationsPage } from './get_translations_page'
import { updateTranslationValue } from './update_translation_value'

import type { CloseDialogType } from '../../../nuc_api/types/request/variables'
import type { AppFramework } from '../../../nuc_api/utils/app_framework'
import { createEntityRequestState } from '../../../nuc_api/utils/create_entity_request_state'
import { createEntityRequestsCore } from '../../../nuc_api/utils/create_entity_requests.core'
import { useApiSuccess } from '../../../nuc_api/utils/use_api_success'
import type { UseLoadingInterface } from '../../../nuc_globals/loading/types/loading/interfaces'
import { useLoading } from '../../../nuc_globals/loading/utils/use_loading'
import type { NucTranslationRequestsInterface } from '../../types/api/translation/interfaces'
import type { NucTranslationObjectInterface } from '../../types/object/translation/interfaces'

export function translationRequests(
  close?: CloseDialogType,
  framework: AppFramework = 'nuxt'
): NucTranslationRequestsInterface {
  const { results, setResults } =
    createEntityRequestState<NucTranslationObjectInterface>(framework)

  const { loading, setLoading }: UseLoadingInterface = useLoading()
  const { apiSuccess } = useApiSuccess()

  const { getAll, store, edit, remove } =
    createEntityRequestsCore<NucTranslationObjectInterface>({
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
