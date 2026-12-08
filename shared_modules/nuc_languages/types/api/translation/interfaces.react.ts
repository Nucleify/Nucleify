import type { EntityResultsType } from '../../../../nuc_api/types/entity/variables'
import type { LoadingType } from '../../../../nuc_globals/loading/types/loading/variables'
import type { NucTranslationObjectInterface } from '../../object/translation/interfaces'
import type {
  CategoryItem,
  PaginatedResponse,
  TranslationBatchItem,
  TranslationPageQuery,
} from './core/interfaces'

export interface NucTranslationRequestsInterface {
  results: EntityResultsType<NucTranslationObjectInterface>
  loading: LoadingType
  getAllTranslations: (loading?: boolean) => Promise<void>
  storeTranslation: (
    data: NucTranslationObjectInterface,
    getData: () => Promise<void>
  ) => Promise<void>
  editTranslation: (
    data: NucTranslationObjectInterface,
    getData: () => Promise<void>
  ) => Promise<void>
  deleteTranslation: (id: number, getData: () => Promise<void>) => Promise<void>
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
