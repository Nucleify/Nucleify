# Admin dashboard layout

The admin home dashboard (`admin/src/pages/[lang]/index.vue`) supports a per-user layout:

- **Customize** opens edit mode
- Reorder widgets (drag or ↑↓), **Half / Full** span, **Hide / Show**
- Reorder / hide individual KPI tiles
- Presets: Default, Compact, Analytics heavy
- **Reset defaults** restores the stock layout
- Persisted in `localStorage` (`admin-dashboard-layout-v3`) and `user_profiles.preferences.dashboard_layout` via `PATCH /api/admin/me`

Helpers: `admin/src/utils/dashboard_layout/`, `admin/src/composables/use_dashboard_layout.ts`.

## Search

**Quick search** and **⌘K** hit `GET /api/admin/search?q=`. Results mix nav destinations, documents, taxonomy terms, and media.

## Widgets

Default board: KPI tiles, Attention, Activity, Status, Publishing calendar, My work, Drafts, Scheduled, Inbox, Comments, System health, Content gaps.

**+ Add widget**: Roles & access, Recent activity, Trash, Recent media, Shortcuts.

`GET /api/admin/dashboard` extras: `myWork`, `calendar`, `health`, `access`, `gaps`.

Migration: `shared_modules/nuc_admin/supabase/migrations/20261206000020_nuc_admin_user_preferences.sql`.
