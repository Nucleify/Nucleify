import { handleAdminApi } from 'nuc_admin/supabase/api/handle'
import { handleCmsAdminApi } from 'nuc_cms/supabase/api/handle'
import { handlePublicCmsApi } from 'nuc_cms/supabase/api/public_cms_handlers'
import { handlePublicPagesApi } from 'nuc_cms/supabase/api/public_pages_handlers'
import { handleCrmApi } from 'nuc_crm/supabase/api/handle'
import { handleLanguagesApi } from 'nuc_languages/supabase/api/handle'

export const supabaseApiGatewayHandlers = [
  handlePublicCmsApi,
  handlePublicPagesApi,
  handleCrmApi,
  handleCmsAdminApi,
  handleAdminApi,
  handleLanguagesApi,
] as const
