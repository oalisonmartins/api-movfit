import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract";
import { UserRepository } from "src/modules/user/domain/repositories/user.repository";

import { Payload } from "../../types/payload.type";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenBlacklist: TokenBlacklist
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET as string,
      issuer: process.env.JWT_TOKEN_ISSUER as string,
      audience: process.env.JWT_TOKEN_AUDIENCE as string,
      ignoreExpiration: false,
    });
  }

  async validate(payload: Payload) {
    const isBlacklisted = await this.tokenBlacklist.has(payload.jti);

    if (isBlacklisted) {
      throw new UnauthorizedException({
        message: "Seu token foi revogado",
        code: "REVOKED_TOKEN",
      });
    }

    const user = await this.userRepository.findOneById(payload.sub);

    if (!user) {
      throw new NotFoundException({
        message: "Usuário não encontrado",
        code: "USER_NOT_FOUND",
      });
    }

    console.log(user);

    return {
      id: user.id,
      email: user.email,
    };
  }
}
