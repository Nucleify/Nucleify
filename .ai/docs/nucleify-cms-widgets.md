# CMS widgets

Marketing pages use `section.*` widgets from `shared_modules/nuc_cms`. Posts use `block.*` from `cms/post_blocks/`. Page frames live in the page-template registry. Public frame runtime lives in `nuc_cms`; `web` layouts/pages are thin hosts.

One marketing register: `cms/default_section_widgets.ts`. Vue pack `registerDefaultCmsPack()` loads `sections/<slug>/index.vue`. Emit shells read `cms/section_emit_catalog/` derived from the same list.

## Add a marketing section

1. Add defaults under `cms/defaults/marketing_props/`.
2. Add a widget with `adminFields` and append it to `defaultSectionWidgets`.
3. Add `shared_modules/nuc_cms/sections/<name>/index.vue` (`webComponentKey` = `sections/<name>`).
4. Regenerate seeders when the section belongs on a canonical page:

```bash
pnpm exec vite-node --config vitest.config.ts .config/scripts/gen-cms-defaults.mts
```

## Add a page template

1. Implement chrome under `shared_modules/nuc_cms/templates/`.
2. Call `registerPageTemplate({ id, label, frameEffects, Rail?, Shear? })` from `registerDefaultCmsPack()`.
3. Pick the template on the page document (`cms_documents.template`).

## Add a post body block

Append a widget to `postBlockWidgets` in `cms/post_blocks/` and render that type in `components/post_body/index.vue`.

Section helpers (`use_section_props/`, frame composables) are re-exported from `nuc_cms` / `@shared_modules`.
