-- Unpublished edits of a published document. Public reads use `data`;
-- publish copies `draft_data` into `data` and clears it.
alter table public.cms_documents
  add column if not exists draft_data jsonb;
