import type { NavDest } from './types'

export const NAV_DESTINATIONS: NavDest[] = [
  { label: 'Dashboard', path: '', group: 'Navigate' },
  {
    label: 'Pages',
    path: '/collections/pages',
    group: 'Collections',
    keywords: ['page', 'pages'],
  },
  {
    label: 'Media',
    path: '/collections/media',
    group: 'Collections',
    keywords: ['image', 'images', 'file', 'files', 'library'],
  },
  { label: 'Menus', path: '/collections/menus', group: 'Collections' },
  {
    label: 'Redirects',
    path: '/collections/redirects',
    group: 'Collections',
  },
  { label: 'Activity', path: '/activity', group: 'Collections' },
  { label: 'Users', path: '/collections/users', group: 'Collections' },
  { label: 'Roles', path: '/roles', group: 'Collections' },
  {
    label: 'CRM overview',
    path: '/crm',
    group: 'CRM',
    keywords: ['crm', 'leads', 'pipeline', 'sales'],
  },
  {
    label: 'Kanban',
    path: '/crm/kanban',
    group: 'CRM',
    keywords: ['leads', 'board', 'deals', 'pipeline'],
  },
  {
    label: 'Funnel report',
    path: '/crm/funnel',
    group: 'CRM',
    keywords: ['utm', 'sources', 'attribution'],
  },
  {
    label: 'Documents',
    path: '/crm/documents',
    group: 'CRM',
    keywords: ['templates', 'estimate', 'pdf'],
  },
  {
    label: 'CRM settings',
    path: '/crm/settings',
    group: 'CRM',
    keywords: ['sla', 'kpi', 'knowledge', 'reply'],
  },
  {
    label: 'Contact',
    path: '/crm/contact',
    group: 'CRM',
    keywords: ['inbox', 'messages', 'form'],
  },
  {
    label: 'Posts',
    path: '/collections/posts',
    group: 'Blog',
    keywords: ['post', 'posts', 'blog'],
  },
  {
    label: 'Comments',
    path: '/collections/comments',
    group: 'Blog',
  },
  {
    label: 'Categories',
    path: '/collections/posts',
    group: 'Blog',
    keywords: ['category', 'categories', 'taxonomy', 'term', 'terms'],
  },
  { label: 'Header', path: '/globals/header', group: 'Globals' },
  { label: 'Footer', path: '/globals/footer', group: 'Globals' },
  {
    label: 'Account',
    path: '/settings',
    group: 'Globals',
    keywords: ['settings', 'profile'],
  },
]

export const COLLECTION_BADGE: Record<string, string> = {
  pages: 'Page',
  posts: 'Post',
  media: 'Media',
}

export const COLLECTION_ICON: Record<string, string> = {
  pages: 'Pages',
  posts: 'Posts',
  media: 'Media',
}
