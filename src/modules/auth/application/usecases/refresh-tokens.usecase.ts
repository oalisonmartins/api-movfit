import { Injectable, NotFoundException } from "@nestjs/common";
import { AuthOutput } from "src/modules/auth/application/types/auth.types";
import { RefreshTokensInput } from "src/modules/auth/application/types/refresh-tokens.types";
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract";
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract";
import { UserRepository } from "src/modules/user/domain/repositories/user.repository";

@Injectable()
export class RefreshTokensUsecase {
  constructor(
    private readonly tokenGenerator: TokenGenerator,
    private readonly tokenVerificator: TokenVerificator,
    private readonly userReUserRepository: UserRepository
  ) {}

  async execute(input: RefreshTokensInput): Promise<AuthOutput> {
    const { sub } = await this.tokenVerificator.verify(input.refreshToken);

    const user = await this.userReUserRepository.findOneById(sub);

    if (!user) {
      throw new NotFoundException({
        message: "Usuário não encontrado",
        code: "USER_NOT_FOUND",
      });
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenGenerator.generateAccessToken(user.id),
      this.tokenGenerator.generateRefreshToken(user.id),
    ]);

    return { accessToken, refreshToken };
  }
}
