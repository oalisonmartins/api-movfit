import { Injectable } from "@nestjs/common"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { SocialTokenVerifier } from "../../domain/contracts/social-token-verifier.contract"
import { TokenGenerator } from "../../domain/contracts/token-generator.contract"
import type { SocialIdentity } from "../../domain/contracts/types/social-identity.type"
import type { AuthProvider } from "../../domain/enums/auth-provider.enum"
import { UserAuthProviderRepository } from "../../domain/repositories/user-auth-provider.repository"
import { SocialEmailNotVerifiedError } from "../errors/social-email-not-verified.error"
import type { AuthOutput } from "../types/auth.type"
import type { SigninWithSocialProviderInput } from "../types/signin-with-social-provider.type"

interface LinkOrCreateUserInput {
  provider: AuthProvider
  identity: SocialIdentity
  name?: string
}

interface ResolveNameInput {
  name?: string
  identity: SocialIdentity
  email: string
}

@Injectable()
export class SigninWithSocialProviderUseCase {
  constructor(
    private readonly socialTokenVerifier: SocialTokenVerifier,
    private readonly userAuthProviderRepository: UserAuthProviderRepository,
    private readonly userRepository: UserRepository,
    private readonly tokenGenerator: TokenGenerator,
    private readonly transaction: TransactionRunner,
  ) {}

  async execute(input: SigninWithSocialProviderInput): Promise<AuthOutput> {
    const identity = await this.socialTokenVerifier.verify({
      provider: input.provider,
      identityToken: input.identityToken,
    })

    const userAuthProvider = await this.userAuthProviderRepository.findOne({
      provider: input.provider,
      providerUserId: identity.providerUserId,
    })

    const user = userAuthProvider
      ? await this.findLinkedUser(userAuthProvider.userId)
      : await this.linkOrCreateUser({ provider: input.provider, identity, name: input.name })

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenGenerator.generateAccessToken(user.id),
      this.tokenGenerator.generateRefreshToken(user.id),
    ])

    return { accessToken, refreshToken }
  }

  private async findLinkedUser(userId: string): Promise<User> {
    const user = await this.userRepository.findOneById(userId)

    if (user === null) {
      throw new UserNotFoundError()
    }

    return user
  }

  private async linkOrCreateUser({ provider, identity, name }: LinkOrCreateUserInput): Promise<User> {
    if (identity.email === null || !identity.isEmailVerified) {
      throw new SocialEmailNotVerifiedError()
    }

    const email = identity.email

    return this.transaction.run(async () => {
      const existingUser = await this.userRepository.findOneByEmail(email)

      if (existingUser?.passwordHash) {
        // E-mail never verified at sign-up: drop the password so a pre-registration cannot keep access (RSK-01).
        await this.userRepository.clearPassword(existingUser.id)
      }

      const user =
        existingUser ??
        (await this.userRepository.create({
          name: this.resolveName({ name, identity, email }),
          email,
        }))

      await this.userAuthProviderRepository.create({
        userId: user.id,
        provider,
        providerUserId: identity.providerUserId,
      })

      return user
    })
  }

  private resolveName({ name, identity, email }: ResolveNameInput): string {
    const informedName = name?.trim()

    if (informedName) {
      return informedName
    }

    return identity.name ?? email.split("@")[0]
  }
}
