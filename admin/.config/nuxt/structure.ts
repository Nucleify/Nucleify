import { resolve } from 'node:path'

const root = resolve(process.cwd(), '..')
const adminSrc = resolve(process.cwd(), 'src')

export const structureConfig = {
  srcDir: 'src',
  serverDir: 'src/server',
  // Bundle nui tokens with the render-blocking sheet (not only the client plugin chunk).
  css: [
    'nucleify-ui/styles/variables.css',
    'nucleify-ui/styles/global.css',
    resolve(root, 'shared_modules/nuc_ui/tokens.css'),
    // primitives.scss is @use'd from admin.scss (Nuxt css[] missed ~/components/…).
    '~/assets/admin.scss',
  ],
  vue: {
    compilerOptions: {
      isCustomElement: (tag: string) => tag.startsWith('nui-'),
    },
  },
  imports: {
    dirs: ['composables/*/index.ts', 'utils/*/index.ts'],
  },
  components: [
    {
      path: '~/components',
      pathPrefix: false,
      extensions: ['vue'],
      ignore: ['**/utils/**'],
    },
    {
      path: '~/components/fields',
      prefix: 'Field',
      pathPrefix: false,
      extensions: ['vue'],
      ignore: ['**/utils/**'],
    },
    {
      path: '~/components/media',
      prefix: 'Media',
      pathPrefix: false,
      extensions: ['vue'],
      ignore: ['**/utils/**'],
    },
    {
      path: '~/components/shell',
      prefix: 'Admin',
      pathPrefix: false,
      extensions: ['vue'],
      ignore: ['**/utils/**'],
    },
    {
      path: '~/components/ui',
      prefix: 'Admin',
      pathPrefix: false,
      extensions: ['vue'],
      ignore: ['**/utils/**'],
    },
  ],
  alias: {
    '@web': resolve(root, 'web/src'),
    '@admin': adminSrc,
    '@shared_modules': resolve(root, 'shared_modules'),
    modules: resolve(root, 'shared_modules'),
    nuc_ui: resolve(root, 'shared_modules/nuc_ui'),
    'modules/*': resolve(root, 'shared_modules/*'),
    nuc_api: resolve(root, 'shared_modules/nuc_api/supabase/api/server.ts'),
    nuc_admin: resolve(root, 'shared_modules/nuc_admin'),
    nuc_cms: resolve(root, 'shared_modules/nuc_cms'),
    nuc_crm: resolve(root, 'shared_modules/nuc_crm'),
    nuc_colors: resolve(root, 'shared_modules/nuc_colors'),
    nuc_languages: resolve(root, 'shared_modules/nuc_languages'),
    nuc_server: resolve(adminSrc, 'server/nuc_server.ts'),
    nucleify: resolve(root, 'shared_modules/index.ts'),
  },
}
