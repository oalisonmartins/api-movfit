import type { AuthProvider } from "../enums/auth-provider.enum"

export interface UserAuthProvider {
  id: string
  userId: string
  provider: AuthProvider
  providerUserId: string
  createdAt: Date
  updatedAt: Date
}
