import { resolve } from 'node:path'

const root = resolve(process.cwd(), '..')
const adminSrc = resolve(process.cwd(), 'src')

export const nitroConfig = {
  nitro: {
    preset: process.env.NITRO_PRESET || 'cloudflare',
    poweredByHeader: false,
    alias: {
      '@web': resolve(root, 'web/src'),
      '@admin': resolve(adminSrc, 'index.server.ts'),
      '@shared_modules': resolve(root, 'shared_modules/index.ts'),
      nuc_api: resolve(root, 'shared_modules/nuc_api/supabase/api/server.ts'),
      nuc_admin: resolve(root, 'shared_modules/nuc_admin'),
      nuc_cms: resolve(root, 'shared_modules/nuc_cms'),
      nuc_crm: resolve(root, 'shared_modules/nuc_crm'),
      nuc_colors: resolve(root, 'shared_modules/nuc_colors'),
      nuc_languages: resolve(root, 'shared_modules/nuc_languages'),
      nuc_server: resolve(adminSrc, 'server/nuc_server.ts'),
    },
    handlers: [
      {
        middleware: true,
        handler: resolve(
          root,
          'shared_modules/nuc_cms/server/middleware/cors.ts'
        ),
      },
    ],
  },
}
