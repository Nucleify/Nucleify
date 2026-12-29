# API wiring (`nuc_api`)

Client helpers, gateway dispatch, toasts, and Supabase access live in `shared_modules/nuc_api/`.

- Browser hosts import client helpers from `@shared_modules` or `nuc_client` → `shared_modules/nuc_api/supabase/client/index.ts`. The client barrel is `shared_modules/nuc_api/index.ts`.
- Admin calls `apiRequest` + `resolveApiHandleData` and `flashToast` from `@shared_modules`. No admin wrappers around send/get or toast.
- Server / Nitro import `nuc_api` → `shared_modules/nuc_api/supabase/api/server.ts`.
- `createRequestState` is in `utils/entity_state.ts`. `createEntityRequests` is in `utils/entity_requests.ts`. Entity method types live on `EntityRequests`. Success toasts go through `apiSuccess`.
- Gateway handlers return `useApiStatus()`. Object inputs use `kind`: `ok`, `error`, `body`, `deleted`, `supabase`, `scope`. `useApiStatus()` skips; `useApiStatus(405)` is method not allowed.
- `ApiHandlerResult` is in `types/context.ts`. Authenticated route tables use `dispatchWith`. Auth errors go through `fromGatewayError`.
- `dispatchSupabaseApiGateway` walks `supabaseApiGatewayHandlers` in `supabase/api/gateway_dispatch/`.
- `nuc_languages` `translationRequests(close?)` uses `createRequestState()`.

Verify: `pnpm -s check && pnpm -s typeslint && pnpm -s tests`.
