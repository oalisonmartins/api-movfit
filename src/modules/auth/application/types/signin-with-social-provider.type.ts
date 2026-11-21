import type { AuthProvider } from "../../domain/enums/auth-provider.enum"

export interface SigninWithSocialProviderInput {
  provider: AuthProvider
  identityToken: string
  name?: string
}
