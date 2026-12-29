/** Fields Supabase returns as ISO strings; dashboard expects `yyyy-mm-dd hh:mm:ss` (UTC). */
export const RESPONSE_TIMESTAMPTZ_FIELDS = ['created_at', 'updated_at'] as const
