import type { AuthProvider } from "../../enums/auth-provider.enum"

export interface VerifySocialTokenInput {
  provider: AuthProvider
  identityToken: string
}
