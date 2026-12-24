-- Default OG image is served by the web app on dev.nucleify.io.
update public.cms_documents
set data = jsonb_set(
      data,
      '{seo,ogImage}',
      to_jsonb('https://dev.nucleify.io/img/og-image.png'::text)
    ),
    updated_at = now()
where data #>> '{seo,ogImage}' in (
  'https://nucleify.io/img/og-image.png',
  '/img/og-image.png'
);
