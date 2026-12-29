export interface UseDocsInterface {
  prefetchFirstPage: (lang?: string) => Promise<void>
  prefetchAll: (lang?: string) => Promise<void>
}
