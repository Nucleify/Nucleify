import type { NucCrmKnowledgeFolderInterface } from '../../types/crm'

export function isFolder(
  value: unknown
): value is NucCrmKnowledgeFolderInterface {
  const v = value as Partial<NucCrmKnowledgeFolderInterface> | null
  return Boolean(v) && typeof v?.id === 'string' && typeof v?.name === 'string'
}
