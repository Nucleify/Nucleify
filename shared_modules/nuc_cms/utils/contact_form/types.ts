export type HomeContactWebsiteType = 'landing' | 'business' | 'blog' | 'help'

export interface HomeContactPayload {
  email: string
  website_type: HomeContactWebsiteType
  message?: string
}

export interface HomeContactValidation {
  email?: string
  website_type?: string
  message?: string
}
