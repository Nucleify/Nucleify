export function attentionTone(id: string) {
  if (id === 'inbox' || id === 'scheduled') return 'info'
  if (id === 'comments' || id === 'drafts') return 'warn'
  return 'neutral'
}
