import type { ApiAuthRoute } from 'nuc_api'

import {
  handleCrmDocumentCreate,
  handleCrmDocumentDelete,
  handleCrmDocumentPatch,
  handleCrmDocumentPreview,
  handleCrmDocumentsList,
  handleCrmDocumentsReset,
} from '../crm_documents_handlers'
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
} from '../crm_leads_handlers'
import {
  handleCrmDrafts,
  handleCrmEstimate,
  handleCrmEstimateLink,
} from '../crm_outreach_handlers'
import {
  handleCrmFollowupCheck,
  handleCrmIntegrations,
  handleCrmKnowledgeGet,
  handleCrmKnowledgePut,
  handleCrmSettingsGet,
  handleCrmSettingsPatch,
  handleCrmSummary,
} from '../crm_settings_handlers'

export const crmRoutes: ApiAuthRoute[] = [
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
