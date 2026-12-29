import type { ApiResponseType } from '../../types/request'

// Next (dev) + React StrictMode can invoke client effects twice, which often
// results in duplicate GETs. We de-duplicate *in-flight* GET requests by URL.
export const inflightGetRequests = new Map<
  string,
  Promise<ApiResponseType<unknown>>
>()
