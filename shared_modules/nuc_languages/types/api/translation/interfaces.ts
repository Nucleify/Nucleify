import type {
  DeleteEntityRequestType,
  EditEntityRequestType,
  GetAllEntitiesRequestType,
  StoreEntityRequestType,
} from '../../../../nuc_api/types/entity/functions'
import type { EntityResultsType } from '../../../../nuc_api/types/entity/variables'
import type { LoadingRefType } from '../../../../nuc_globals/loading/types/loading/variables'
import type { NucTranslationObjectInterface } from '../../object/translation/interfaces'
import type {
  CategoryItem,
  PaginatedResponse,
  TranslationBatchItem,
  TranslationPageQuery,
} from './core/interfaces'

export interface NucTranslationRequestsInterface {
  results: EntityResultsType<NucTranslationObjectInterface>
  loading: LoadingRefType
  getAllTranslations: GetAllEntitiesRequestType<NucTranslationObjectInterface>
  storeTranslation: StoreEntityRequestType<NucTranslationObjectInterface>
  editTranslation: EditEntityRequestType<NucTranslationObjectInterface>
  deleteTranslation: DeleteEntityRequestType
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
