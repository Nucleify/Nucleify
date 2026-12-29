import type {
  CrmStage,
  NucCrmLeadInterface,
  NucCrmSlaSettingsInterface,
} from 'nuc_crm'

export interface CrmKanbanBoardProps {
  leads: NucCrmLeadInterface[]
  allLeads: NucCrmLeadInterface[]
  sla: NucCrmSlaSettingsInterface
  canMove: boolean
}

export type CrmKanbanBoardEmit = {
  (event: 'open', id: string): void
  (event: 'move', id: string, stage: CrmStage): void
}
