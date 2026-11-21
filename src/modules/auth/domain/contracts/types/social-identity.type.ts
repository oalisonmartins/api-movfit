export interface SocialIdentity {
  providerUserId: string
  email: string | null
  isEmailVerified: boolean
  name: string | null
}
