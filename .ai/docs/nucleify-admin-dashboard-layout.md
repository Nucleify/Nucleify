# Admin dashboard layout

The admin home dashboard (`admin/src/pages/[lang]/index.vue`) supports a per-user layout:

- **Customize** (header) opens edit mode
- Reorder widgets (drag or ↑↓), **Half / Full** span, **Hide / Show**
- Reorder / hide individual KPI tiles
- Presets: Default, Compact, Analytics heavy
- **Reset defaults** restores the stock layout
- Persisted in `localStorage` (`admin-dashboard-layout-v3`) **and** `user_profiles.preferences.dashboard_layout` via `PATCH /api/admin/me`

Helpers: `admin/src/utils/dashboard_layout.ts`, `admin/src/composables/use_dashboard_layout.ts`.

## Always-on chrome

- **Quick search** (`AdminDashboardSearch`) and **⌘K** (`AdminCommandPalette`) hit `GET /api/admin/search?q=`
- Results mix **nav destinations** (Pages, Posts, …), **documents**, **taxonomy terms** (Category / Tag badge + folder icon), and **media**
- Each hit shows a stroke icon and a kind badge; category/tag badges use the accent color

## Widgets

Default board (visible): KPI tiles, Attention, Activity, Status, Publishing calendar, My work, Drafts, Scheduled, Inbox, Comments, System health, Content gaps.

Available via **+ Add widget**: Roles & access, Recent activity, Trash, Recent media, Shortcuts.

Preset **Compact** keeps queues + calendar; **Analytics heavy** emphasizes charts, calendar, gaps, health, access.

Widgets use shared `AdminDashboardFeed` rows (title, subtitle, badge, relative time, View all). KPI tiles have tone edges and pulse dots for non-zero queues; charts show period totals; Attention and Shortcuts use card grids.

## API payload extras (`GET /api/admin/dashboard`)

- `myWork` — activity rows for the current `actor_id`
- `calendar` — scheduled docs grouped by day (next 14 days)
- `health` — Supabase / Resend / URL / deploy env checks
- `access` — roles with user counts
- `gaps` — missing locales (en/pl/vn), redirect targets without published path, media missing alt

Migration: `shared_modules/nuc_admin/supabase/migrations/20261206000020_nuc_admin_user_preferences.sql` adds `user_profiles.preferences`.
