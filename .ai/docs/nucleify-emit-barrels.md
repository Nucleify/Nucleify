# nucleify emit barrels (`web-*` / `admin-*`)

Converted hosts import via `@web` and `@shared_modules` (NUI setup lives in `nuc_ui`).

- `@web` → local `src/web-host.ts` (not Nuxt `web/src/index.ts`)
- `@shared_modules` → `shared_modules/index.ts` on convert hosts
- Shims (`useReactive`, Astro params/router, Solid `useRef`) re-exported from `@web`

```bash
pnpm compiler -- convert web --target=astro --force
```
