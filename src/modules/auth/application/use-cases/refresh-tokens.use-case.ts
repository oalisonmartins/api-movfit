import { Injectable } from "@nestjs/common"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { AuthOutput } from "src/modules/auth/application/types/auth.type"
import { RefreshTokensInput } from "src/modules/auth/application/types/refresh-tokens.type"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"

@Injectable()
export class RefreshTokensUseCase {
  constructor(
    private readonly tokenGenerator: TokenGenerator,
    private readonly tokenVerificator: TokenVerificator,
    private readonly userReUserRepository: UserRepository,
  ) {}

  async execute(input: RefreshTokensInput): Promise<AuthOutput> {
    const { sub } = await this.tokenVerificator.verify(input.refreshToken)

    const user = await this.userReUserRepository.findOneById(sub)

    if (!user) {
      throw new UserNotFoundError()
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenGenerator.generateAccessToken(user.id),
      this.tokenGenerator.generateRefreshToken(user.id),
    ])

    return { accessToken, refreshToken }
  }
}
