export type SupabaseErrorLike = {
  message: string
  code?: string
  details?: string | null
  hint?: string | null
}
