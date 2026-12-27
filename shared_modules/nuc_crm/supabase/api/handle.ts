import type { ApiAuthRoute, ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiNotHandled, dispatchAuthRoutes, withGatewayUser } from 'nuc_api'

import {
  handleCrmDocumentCreate,
  handleCrmDocumentDelete,
  handleCrmDocumentPatch,
  handleCrmDocumentPreview,
  handleCrmDocumentsList,
  handleCrmDocumentsReset,
} from './crm_documents_handlers'
import {
  handleCrmContactConvert,
  handleCrmContactLinks,
  handleCrmLeadCreate,
  handleCrmLeadDelete,
  handleCrmLeadGet,
  handleCrmLeadMerge,
  handleCrmLeadNote,
  handleCrmLeadPatch,
  handleCrmLeadsList,
} from './crm_leads_handlers'
import {
  handleCrmDrafts,
  handleCrmEstimate,
  handleCrmEstimateLink,
} from './crm_outreach_handlers'
import {
  handleCrmFollowupCheck,
  handleCrmIntegrations,
  handleCrmKnowledgeGet,
  handleCrmKnowledgePublic,
  handleCrmKnowledgePut,
  handleCrmSettingsGet,
  handleCrmSettingsPatch,
  handleCrmSummary,
} from './crm_settings_handlers'

const crmRoutes: ApiAuthRoute[] = [
  handleCrmSummary,
  handleCrmLeadsList,
  handleCrmLeadCreate,
  handleCrmLeadGet,
  handleCrmLeadPatch,
  handleCrmLeadDelete,
  handleCrmLeadNote,
  handleCrmLeadMerge,
  handleCrmDrafts,
  handleCrmEstimate,
  handleCrmEstimateLink,
  handleCrmContactLinks,
  handleCrmContactConvert,
  handleCrmDocumentsList,
  handleCrmDocumentCreate,
  handleCrmDocumentsReset,
  handleCrmDocumentPatch,
  handleCrmDocumentDelete,
  handleCrmDocumentPreview,
  handleCrmSettingsGet,
  handleCrmSettingsPatch,
  handleCrmKnowledgeGet,
  handleCrmKnowledgePut,
  handleCrmIntegrations,
  handleCrmFollowupCheck,
]

/** `/api/admin/crm/*` (session auth) and `/api/crm-knowledge` (bearer token). */
export async function handleCrmApi(ctx: ApiContext): Promise<ApiHandlerResult> {
  if (ctx.segments[0] === 'crm-knowledge') return handleCrmKnowledgePublic(ctx)
  if (ctx.segments[0] !== 'admin' || ctx.segments[1] !== 'crm') {
    return apiNotHandled()
  }
  return withGatewayUser(ctx, async (gatewayCtx, userId) => {
    const result = await dispatchAuthRoutes(crmRoutes, gatewayCtx, userId)
    return result ?? apiNotHandled()
  })
}
