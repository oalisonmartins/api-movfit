import { randomUUID } from "node:crypto";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract";

@Injectable()
export class JwtTokenGenerator extends TokenGenerator {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {
    super();
  }

  private async sign<T>(sub: string, expiresIn: number, payload?: T) {
    return await this.jwtService.signAsync(
      { sub, ...payload },
      {
        expiresIn,
        audience: this.configService.getOrThrow("JWT_TOKEN_AUDIENCE"),
        issuer: this.configService.getOrThrow("JWT_TOKEN_ISSUER"),
        secret: this.configService.getOrThrow("JWT_SECRET"),
        jwtid: randomUUID(),
      }
    );
  }

  generateAccessToken(userId: string): Promise<string> {
    return this.sign(userId, this.configService.getOrThrow("JWT_TOKEN_TTL"));
  }

  generateRefreshToken(userId: string): Promise<string> {
    return this.sign(userId, this.configService.getOrThrow("JWT_REFRESH_TOKEN_TTL"));
  }
}
