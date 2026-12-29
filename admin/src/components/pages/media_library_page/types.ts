export type MediaRow = {
  id: string
  filename: string
  mime: string
  size: number
  storage_path: string
  alt: string
  folder?: string
  public_url?: string
  deleted_at?: string | null
}
