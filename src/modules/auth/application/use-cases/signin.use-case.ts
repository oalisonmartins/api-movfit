import { Injectable } from "@nestjs/common"
import { InvalidEmailOrPasswordError } from "src/modules/auth/application/errors/invalid-email-or-password.error"
import { AuthOutput } from "src/modules/auth/application/types/auth.type"
import { SigninInput } from "src/modules/auth/application/types/signin.type"
import { PasswordHasher } from "src/modules/auth/domain/contracts/password-hasher.contract"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"

@Injectable()
export class SigninUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenGenerator: TokenGenerator,
  ) {}

  async execute(input: SigninInput): Promise<AuthOutput> {
    const user = await this.userRepository.findOneByEmail(input.email)

    if (!user || user.passwordHash === null) {
      throw new InvalidEmailOrPasswordError()
    }

    const isHashPassword = await this.passwordHasher.compare(input.password, user.passwordHash)

    if (!isHashPassword) {
      throw new InvalidEmailOrPasswordError()
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenGenerator.generateAccessToken(user.id),
      this.tokenGenerator.generateRefreshToken(user.id),
    ])

    return { accessToken, refreshToken }
  }
}
