export type CrmPermissionSlug =
  | 'crm.read'
  | 'crm.write'
  | 'crm.send'
  | 'crm.documents.write'
  | 'crm.settings.write'

export interface CrmEnv {
  resendKey: string
  from: string
  replyTo: string
  knowledgeApiToken: string
}

export interface CrmEmailAttachment {
  filename: string
  content: string
}
