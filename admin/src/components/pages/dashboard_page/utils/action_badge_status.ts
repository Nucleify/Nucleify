export function actionBadgeStatus(action: string) {
  const a = action.toLowerCase()
  if (a.includes('publish')) return 'published'
  if (a.includes('trash')) return 'trash'
  if (a.includes('save')) return 'draft'
  return 'pending'
}
