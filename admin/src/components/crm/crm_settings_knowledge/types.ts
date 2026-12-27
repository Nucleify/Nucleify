import type { NucCrmKnowledgeBaseInterface } from 'nuc_crm'

export interface CrmSettingsKnowledgeProps {
  knowledge: NucCrmKnowledgeBaseInterface
  canEdit: boolean
}

export type CrmSettingsKnowledgeEmit = {
  (event: 'saved', knowledge: NucCrmKnowledgeBaseInterface): void
}
