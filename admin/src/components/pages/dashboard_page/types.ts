export type DocRow = {
  id: string
  title: string
  slug: string
  collection_slug: string
  locale?: string
  published_at?: string
  updated_at?: string
}

export type Dash = {
  drafts: DocRow[]
  scheduled: DocRow[]
  trash: DocRow[]
  contactNew: {
    id: string
    name: string
    email: string
    type?: string
    created_at?: string
  }[]
  commentsPending: {
    id: string
    author_name?: string
    author_email?: string
    body?: string
    created_at?: string
  }[]
  mediaRecent: {
    id: string
    filename: string
    mime?: string
    alt?: string
    created_at?: string
  }[]
  recentActivity: {
    id: string
    action: string
    entity_type?: string
    entity_id?: string | null
    created_at?: string
  }[]
  myWork: {
    id: string
    title: string
    action: string
    collection_slug?: string
    entity_id?: string | null
    status?: string
    created_at?: string
  }[]
  calendar: {
    day: string
    items: {
      id: string
      title: string
      slug: string
      collection_slug: string
      locale: string
      published_at?: string
    }[]
  }[]
  attention: {
    id: string
    label: string
    count: number
    href: string
  }[]
  access: {
    id: string
    slug: string
    name: string
    users: number
  }[]
  health: {
    id: string
    label: string
    status: 'ok' | 'warn' | 'info' | 'error'
    detail: string
  }[]
  gaps: {
    missingLocales: {
      id: string
      title: string
      collection_slug: string
      slug: string
      missing: string[]
    }[]
    brokenRedirects: {
      id: string
      from_path: string
      to_path: string
      status_code: number
    }[]
    mediaMissingAlt: {
      id: string
      filename: string
      mime?: string
      created_at?: string
    }[]
  }
  stats: {
    drafts: number
    published: number
    scheduled: number
    trash: number
    contactNew: number
    commentsPending: number
    media: number
    activity7d: number
  }
  charts: {
    activityByDay: { day: string; count: number }[]
    statusBreakdown: { label: string; count: number }[]
  }
}
