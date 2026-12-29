import type { NucCrmDocumentInterface } from '../../../types/crm'

export type DocumentSeed = Pick<
  NucCrmDocumentInterface,
  | 'title'
  | 'kind'
  | 'description'
  | 'file_name'
  | 'html_template'
  | 'placeholders'
>
