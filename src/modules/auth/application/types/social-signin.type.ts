import type { AuthProvider } from "../../domain/enums/auth-provider.enum"

export interface SocialSigninInput {
  provider: AuthProvider
  identityToken: string
  name?: string
}
