# @nucleify/shared-modules

Thin shared surface used by `web/`, `admin/`, `docs/` (and convert hosts).

**Not a migrate gate.** External apps convert **as-is** without a prior `shared_modules` refactor - see [Migrate FAQ](https://docs.nucleify.io/en/docs/getting-started/migrate-faq).

Currently absorbed (not git submodules):

- `nuc_admin`
- `nuc_api`
- `nuc_cms`
- `nuc_crm`
- `nuc_globals`
- `nuc_languages`
- `nuc_stores`
- `nuc_ui` (includes `dark_mode`)

Apps import from here directly (or via the `modules` / `@shared_modules` aliases). There is no app-local `modules/` copy.
