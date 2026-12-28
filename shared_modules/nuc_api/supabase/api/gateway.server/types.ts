import { type GatewayListScope } from 'nuc_server'

import type { ApiContext, ApiHandlerResult, Json } from '../../../types/context'

export type CountLastWeekOptions = {
  table: string
  pathStyle?: 'suffix' | 'nested'
  scoped?: boolean
  scopeColumn?: string
  countShape?: 'scalar' | 'object'
}

export type ScopedCrudOptions = {
  table: string
  scopeColumn?: string
  orderBy?: { column: string; ascending: boolean }
  formatRow?: (row: unknown) => unknown
  formatRows?: (rows: unknown[]) => unknown[]
  prepareCreateBody?: (body: Json, scope: GatewayListScope) => Json
  prepareUpdateBody?: (body: Json, scope: GatewayListScope) => Json
  beforeUpdate?: (
    ctx: ApiContext,
    scope: GatewayListScope,
    id: string
  ) => ApiHandlerResult | null
  createStatus?: number
  countShape?: 'scalar' | 'object'
}

export type SimpleCrudCreateResult = Record<string, unknown> | { error: string }

export type SimpleCrudOptions = {
  table: string
  orderBy?: { column: string; ascending: boolean }
  formatRow?: (row: unknown) => unknown
  formatRows?: (rows: unknown[]) => unknown[]
  /** POST body → insert row, or `{ error }` for 400. Replaces validateCreate + buildCreateRow. */
  mapCreate?: (body: Json) => SimpleCrudCreateResult
  validateCreate?: (body: Json) => string | null
  buildCreateRow?: (body: Json) => Record<string, unknown>
  createErrorStatus?: number
  getByIdNotFoundStatus?: number
  countShape?: 'scalar' | 'object'
}

export type ReadOnlyTableOptions = {
  table: string
  formatRows?: (rows: unknown[]) => unknown[]
  postNotImplemented?: string
}

export type EqGetRoute = {
  match: (segments: string[]) => boolean
  table: string
  eq: (segments: string[]) => Record<string, string>
  order?: { column: string; ascending: boolean }
}

export type JwtUserTableOptions = {
  table: string
  onPut: (
    ctx: ApiContext,
    userId: string,
    body: Json
  ) => Promise<ApiHandlerResult>
}
