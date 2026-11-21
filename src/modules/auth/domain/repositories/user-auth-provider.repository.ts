import type { UserAuthProvider } from "../entities/user-auth-provider.entity"
import type { CreateUserAuthProviderInput, FindUserAuthProviderInput } from "./types/user-auth-provider-repository.type"

export abstract class UserAuthProviderRepository {
  abstract findOne(input: FindUserAuthProviderInput): Promise<UserAuthProvider | null>
  abstract create(input: CreateUserAuthProviderInput): Promise<UserAuthProvider>
}
