import type { DocumentSeed } from './types'

export async function loadDefaultDocuments(): Promise<DocumentSeed[]> {
  const mod = await import('../default_documents.json')
  return (mod.default ?? mod) as unknown as DocumentSeed[]
}
