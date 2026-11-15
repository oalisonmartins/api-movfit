import { Injectable } from "@nestjs/common"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { RevokedJwtError } from "src/application/errors/revoked-jwt.error"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { PasswordHasher } from "../../domain/contracts/password-hasher.contract"
import { TokenBlacklist } from "../../domain/contracts/token-blacklist.contract"
import { TokenVerificator } from "../../domain/contracts/token-verificator.contract"
import { ResetPasswordInput } from "../types/reset-password.type"
import { assertTokenIssuedAfterPasswordChange } from "../validators/assert-token-issued-after-password-change.validator"

@Injectable()
export class ResetPasswordUseCase {
  constructor(
    private readonly tokenVerificator: TokenVerificator,
    private readonly tokenBlacklist: TokenBlacklist,
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: ResetPasswordInput): Promise<void> {
    const { sub, jti, iat, exp, purpose } = await this.tokenVerificator.verify(input.token)

    if (purpose !== "password_reset") {
      throw new InvalidJwtError()
    }

    const isRevoked = await this.tokenBlacklist.has(jti)

    if (isRevoked) {
      throw new RevokedJwtError()
    }

    const user = await this.userRepository.findOneById(sub)

    if (user === null) {
      throw new UserNotFoundError()
    }

    assertTokenIssuedAfterPasswordChange({
      issuedAt: iat,
      passwordChangedAt: user.passwordChangedAt,
    })

    const newPasswordHash = await this.passwordHasher.hash(input.newPassword)

    await this.userRepository.changePassword(user.id, newPasswordHash)

    // Token de redefinição é de uso único: revoga até a expiração natural.
    const tokenTtl = Math.max(0, exp - Math.floor(Date.now() / 1000))
    await this.tokenBlacklist.add(jti, tokenTtl)
  }
}
