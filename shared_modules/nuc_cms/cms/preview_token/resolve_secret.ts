export function resolveSecret(override?: string): string {
  return (
    override ||
    process.env.CMS_PREVIEW_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NUC_PREVIEW_SECRET ||
    'nucleify-cms-preview-dev'
  )
}
