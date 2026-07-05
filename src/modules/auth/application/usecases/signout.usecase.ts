import { Injectable } from "@nestjs/common";
import { SignoutInput } from "src/modules/auth/application/types/signout.types";
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract";
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract";

@Injectable()
export class SignoutUsecase {
  constructor(
    private readonly tokenBlacklist: TokenBlacklist,
    private readonly tokenVerificator: TokenVerificator
  ) {}

  async execute(input: SignoutInput) {
    const [{ jti: accessTokenJti, exp: accessTokenExp }, { jti: refreshTokenJti, exp: refreshTokenExp }] =
      await Promise.all([
        this.tokenVerificator.verify(input.accessToken),
        this.tokenVerificator.verify(input.refreshToken),
      ]);

    const accessTokenTtl = Math.max(0, accessTokenExp - Math.floor(Date.now() / 1000));
    const refreshTokenTtl = Math.max(0, refreshTokenExp - Math.floor(Date.now() / 1000));

    await Promise.all([
      this.tokenBlacklist.add(accessTokenJti, accessTokenTtl),
      this.tokenBlacklist.add(refreshTokenJti, refreshTokenTtl),
    ]);
  }
}
