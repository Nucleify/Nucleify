import type { NucCrmKnowledgeBaseInterface } from '@shared_modules'

export interface CrmSettingsKnowledgeProps {
  knowledge: NucCrmKnowledgeBaseInterface
  canEdit: boolean
}

export type CrmSettingsKnowledgeEmit = {
  (event: 'saved', knowledge: NucCrmKnowledgeBaseInterface): void
}
