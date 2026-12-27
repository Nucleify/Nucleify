# Admin CRM

Rail group **CRM** in `admin/` (`/[lang]/crm/*`). Module: `shared_modules/nuc_crm`.

## Pages

| Route | What |
|-------|------|
| `/crm` | Overview — period chips, stats, KPIs, lead velocity, breakdowns, needs attention |
| `/crm/kanban` | Pipeline board, filters, CSV export, lead drawer (`?lead=<id>`), Add lead |
| `/crm/funnel` | Weekly leads per lane, sizes, sources, angles, landing paths, referrers |
| `/crm/documents` | HTML templates with `{{ placeholders }}` + static PDFs; preview, restore defaults |
| `/crm/settings` | Tabs (`?tab=`): SLA & preferences, `kpis`, `knowledge`, `integrations`, `data` |
| `/crm/contact` | Contact inbox (old `/collections/contact` redirects here); Convert to lead / Open lead |

Shortcuts: `g c` → CRM, `g k` → Kanban. Rail badges: actionable leads (Kanban), new submissions (Contact).

## Leads

- Public contact form → `cms_contact_submissions` **and** a `crm_leads` row in `new` (lane `contact`, author `contact-form`). Lead creation failure never fails the form.
- Manual: Kanban → Add lead. Older submissions: Contact inbox → Convert to lead (idempotent per submission).
- Quote references `NQ-YYYY-NNNN` come from `crm_allocate_quote_reference()` (service role only).
- Lead drawer: stage / lost reason, owner, next action, size, budget gap, notes and logged contacts, reply drafts (Resend), estimate (HTML from a CRM document → `crm-estimates` bucket → email attachment), merge duplicate, anonymise, delete.

## Data

Migration `shared_modules/nuc_crm/supabase/migrations/20261227200000_nuc_crm.sql` (idempotent): `crm_leads`, `crm_lead_activities`, `crm_outbound_messages`, `crm_reply_drafts`, `crm_settings`, `crm_documents`, `crm_quote_reference_counters`; private buckets `crm-documents`, `crm-estimates`. RLS on, no policies — all access goes through the API with the service role.

Default documents (`supabase/api/default_documents.json`) are inserted on the first documents list; `POST /api/admin/crm/documents/reset` restores missing ones.

## Permissions

Seeder `20261227200001_nuc_crm_perms_seeder.sql`:

| Slug | Owner / Admin | Editor |
|------|---------------|--------|
| `crm.read` | ✓ | ✓ |
| `crm.write` | ✓ | |
| `crm.send` | ✓ | |
| `crm.documents.write` | ✓ | |
| `crm.settings.write` | ✓ | |

`GET /api/admin/crm/summary` returns the caller's CRM permissions, owner options, settings and counts.

## API

Handlers in `shared_modules/nuc_crm/supabase/api/` (`handleCrmApi`, registered in `gateway_dispatch.ts`):

- `/api/admin/crm/leads[/:id[/notes|merge|drafts|estimate]]`
- `/api/admin/crm/contact[/:submissionId/convert]`
- `/api/admin/crm/documents[/:id[/preview]|/reset]`
- `/api/admin/crm/settings`, `/knowledge`, `/integrations`, `/summary`, `/followups/check`
- `GET /api/crm-knowledge` — reply knowledge for external tools, `Authorization: Bearer $NUXT_KNOWLEDGE_API_TOKEN`; query `folder`, `q`, `format=markdown`.

## Env

| Var | Use |
|-----|-----|
| `AUTH_EMAIL_RESEND_KEY`, `AUTH_EMAIL_FROM` | Reply drafts, estimates, follow-up digest |
| `CONTACT_FORM_EMAIL` | Reply-to on outgoing CRM email |
| `NUXT_KNOWLEDGE_API_TOKEN` | Enables `/api/crm-knowledge` |

## Tests

```bash
pnpm exec vitest run shared_modules/nuc_crm
```
