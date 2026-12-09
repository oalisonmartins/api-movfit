import { Injectable } from "@nestjs/common"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { RevokedJwtError } from "src/application/errors/revoked-jwt.error"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { AuthOutput } from "src/modules/auth/application/types/auth.type"
import { RefreshTokensInput } from "src/modules/auth/application/types/refresh-tokens.type"
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { assertTokenIssuedAfterPasswordChange } from "../validators/assert-token-issued-after-password-change.validator"
import { assertTokenType } from "../validators/assert-token-type.validator"

@Injectable()
export class RefreshTokensUseCase {
  constructor(
    private readonly tokenGenerator: TokenGenerator,
    private readonly tokenVerificator: TokenVerificator,
    private readonly tokenBlacklist: TokenBlacklist,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(input: RefreshTokensInput): Promise<AuthOutput> {
    const payload = await this.tokenVerificator.verify(input.refreshToken)
    const { sub, jti, iat, exp, purpose } = payload

    if (purpose === "password_reset") {
      throw new InvalidJwtError()
    }

    assertTokenType(payload, "refresh")

    const isRevoked = await this.tokenBlacklist.has(jti)

    if (isRevoked) {
      throw new RevokedJwtError()
    }

    const user = await this.userRepository.findOneById(sub)

    if (!user) {
      throw new UserNotFoundError()
    }

    assertTokenIssuedAfterPasswordChange({
      issuedAt: iat,
      passwordChangedAt: user.passwordChangedAt,
    })

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenGenerator.generateAccessToken(user.id),
      this.tokenGenerator.generateRefreshToken(user.id),
    ])

    // Rotação: o refresh token usado não pode ser reaproveitado.
    const refreshTokenTtl = Math.max(0, exp - Math.floor(Date.now() / 1000))
    await this.tokenBlacklist.add(jti, refreshTokenTtl)

    return { accessToken, refreshToken }
  }
}
