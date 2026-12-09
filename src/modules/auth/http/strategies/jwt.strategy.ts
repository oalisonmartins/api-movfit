import { Injectable } from "@nestjs/common"
import { PassportStrategy } from "@nestjs/passport"
import { ExtractJwt, Strategy } from "passport-jwt"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { RevokedJwtError } from "src/application/errors/revoked-jwt.error"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { assertTokenIssuedAfterPasswordChange } from "src/modules/auth/application/validators/assert-token-issued-after-password-change.validator"
import { assertTokenType } from "src/modules/auth/application/validators/assert-token-type.validator"
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { Payload } from "../../types/payload.type"

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenBlacklist: TokenBlacklist,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET as string,
      issuer: process.env.JWT_TOKEN_ISSUER as string,
      audience: process.env.JWT_TOKEN_AUDIENCE as string,
      ignoreExpiration: false,
    })
  }

  async validate(payload: Payload) {
    if (payload.purpose === "password_reset") {
      throw new InvalidJwtError()
    }

    assertTokenType(payload, "access")

    const isBlacklisted = await this.tokenBlacklist.has(payload.jti)

    if (isBlacklisted) {
      throw new RevokedJwtError()
    }

    const user = await this.userRepository.findOneById(payload.sub)

    if (!user) {
      throw new UserNotFoundError()
    }

    assertTokenIssuedAfterPasswordChange({ issuedAt: payload.iat, passwordChangedAt: user.passwordChangedAt })

    return {
      id: user.id,
      email: user.email,
    }
  }
}
