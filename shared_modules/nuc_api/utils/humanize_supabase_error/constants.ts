export const AUTH_MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'Incorrect email or password.',
  'Email not confirmed': 'Please confirm your email before signing in.',
  'User already registered': 'An account with this email already exists.',
  'Password should be at least 6 characters':
    'Password must be at least 6 characters long.',
  'Signup requires a valid password': 'Please enter a valid password.',
  'Unable to validate email address: invalid format':
    'Please enter a valid email address.',
  'Email rate limit exceeded': 'Too many attempts. Please try again later.',
  'For security purposes, you can only request this after':
    'Too many attempts. Please wait a moment and try again.',
}

export const CODE_MESSAGES: Record<string, string> = {
  '23502': 'A required field is missing.',
  '23505': 'This value already exists.',
  '23503': 'This operation references a record that does not exist.',
  '23514': 'The provided value is invalid.',
  '42501': 'You do not have permission to perform this action.',
  '22P02': 'Invalid value format.',
  PGRST116: 'Record not found.',
  PGRST301: 'Request timed out. Please try again.',
}

export const COLUMN_LABELS: Record<string, string> = {
  id: 'User ID',
  email: 'Email',
  name: 'Name',
  password: 'Password',
  role: 'Role',
  avatar: 'Avatar',
  language: 'Language',
  country: 'Country',
}

export const TABLE_LABELS: Record<string, string> = {
  user_profiles: 'user profile',
  friendships: 'friendship',
  articles: 'article',
  contacts: 'contact',
  files: 'file',
  modules: 'module',
  pages: 'page',
  translations: 'translation',
}
