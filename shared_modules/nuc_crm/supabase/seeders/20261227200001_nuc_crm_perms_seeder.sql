-- CRM permissions. Owners and admins get all of them; editors can read the pipeline.

insert into public.permissions (slug, name)
values
  ('crm.read', 'Read CRM leads'),
  ('crm.write', 'Edit CRM leads'),
  ('crm.send', 'Send CRM emails'),
  ('crm.documents.write', 'Manage CRM documents'),
  ('crm.settings.write', 'Manage CRM settings')
on conflict (slug) do update set name = excluded.name;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
cross join public.permissions p
where r.slug in ('owner', 'admin')
  and p.slug in (
    'crm.read',
    'crm.write',
    'crm.send',
    'crm.documents.write',
    'crm.settings.write'
  )
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
cross join public.permissions p
where r.slug = 'editor'
  and p.slug = 'crm.read'
on conflict do nothing;
