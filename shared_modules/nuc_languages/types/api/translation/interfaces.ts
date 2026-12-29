import type {
  EntityRequests,
  EntityResultsType,
} from '../../../../nuc_api/types/entity'
import type { LoadingRefType } from '../../../../nuc_globals/loading/types/loading/variables'
import type { NucTranslationObjectInterface } from '../../object/translation/interfaces'
import type {
  CategoryItem,
  PaginatedResponse,
  TranslationBatchItem,
  TranslationPageQuery,
} from './core/interfaces'

type TranslationRequests = EntityRequests<NucTranslationObjectInterface>

export interface NucTranslationRequestsInterface {
  results: EntityResultsType<NucTranslationObjectInterface>
  loading: LoadingRefType
  getAllTranslations: TranslationRequests['getAll']
  storeTranslation: TranslationRequests['store']
  editTranslation: TranslationRequests['edit']
  deleteTranslation: TranslationRequests['remove']
  getTranslationCategories: (locale: string) => Promise<CategoryItem[]>
  getTranslationsPage: (
    query: TranslationPageQuery
  ) => Promise<PaginatedResponse | null>
  updateTranslationValue: (
    id: number,
    value: string,
    onSuccess?: () => void | Promise<void>
  ) => Promise<void>
  batchUpdateTranslations: (
    items: TranslationBatchItem[],
    onSuccess?: () => void | Promise<void>
  ) => Promise<void>
}
