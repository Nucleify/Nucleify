export function crmLeadLink(lang: string, leadId: string): string {
  return `/${lang}/crm/kanban?lead=${encodeURIComponent(leadId)}`
}
