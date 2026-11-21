import type { AuthProvider } from "../../enums/auth-provider.enum"

export interface FindUserAuthProviderInput {
  provider: AuthProvider
  providerUserId: string
}

export interface CreateUserAuthProviderInput {
  userId: string
  provider: AuthProvider
  providerUserId: string
}
