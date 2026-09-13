import { Injectable } from "@nestjs/common"
import { PassportStrategy } from "@nestjs/passport"
import { ExtractJwt, Strategy } from "passport-jwt"
import { RevokedJsonWebTokenError } from "src/application/errors/revoked-json-web-token.error"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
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
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        ExtractJwt.fromUrlQueryParameter("accessToken"),
      ]),
      secretOrKey: process.env.JWT_SECRET as string,
      issuer: process.env.JWT_TOKEN_ISSUER as string,
      audience: process.env.JWT_TOKEN_AUDIENCE as string,
      ignoreExpiration: false,
    })
  }

  async validate(payload: Payload) {
    const isBlacklisted = await this.tokenBlacklist.has(payload.jti)

    if (isBlacklisted) {
      throw new RevokedJsonWebTokenError()
    }

    const user = await this.userRepository.findOneById(payload.sub)

    if (!user) {
      throw new UserNotFoundError()
    }

    return {
      id: user.id,
      email: user.email,
    }
  }
}
