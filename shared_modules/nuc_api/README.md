# nuc_api

Client helpers, gateway dispatch, entity requests, toasts, and Supabase access.

- Browser hosts import client helpers from `@shared_modules` or `nuc_client` → `shared_modules/nuc_api/supabase/client/index.ts`. The `nuc_api` client barrel is `shared_modules/nuc_api/index.ts`.
- Server / Nitro import `nuc_api` → `shared_modules/nuc_api/supabase/api/server.ts`.
- Gateway handlers return `useApiStatus()`. Object inputs use `kind`: `ok`, `error`, `body`, `deleted`, `supabase`, `scope`. `useApiStatus()` skips; `useApiStatus(405)` is method not allowed.
- Authenticated route tables use `dispatchWith`. Auth errors go through `fromGatewayError`.
- `dispatchSupabaseApiGateway` walks `supabaseApiGatewayHandlers` in `supabase/api/gateway_dispatch/`.

Client code calls `/api/...`. Privileged work stays on the server.
