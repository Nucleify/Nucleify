export type HttpMethodType = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

export type ApiResponseType<T> = T | { data: T }

export type ActionType = 'delete' | 'show' | 'create' | 'edit'

export type CloseDialogType = (action?: ActionType) => void

export interface ApiHandleOptionsInterface<T> {
  url: string
  method?: HttpMethodType
  data?: object | null
  id?: string | number | null
  loading?: boolean
  setLoading?: (value: boolean) => void
  onSuccess: (data: T) => void | Promise<void>
}
