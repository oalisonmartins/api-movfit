import { BadRequestException, Injectable } from "@nestjs/common";
import { AuthOutput } from "src/modules/auth/application/types/auth.types";
import { SigninInput } from "src/modules/auth/application/types/signin.types";
import { PasswordHasher } from "src/modules/auth/domain/contracts/password-hasher.contract";
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract";
import { UserRepository } from "src/modules/user/domain/repositories/user.repository";

@Injectable()
export class SigninUsecase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenGenerator: TokenGenerator
  ) {}

  async execute(input: SigninInput): Promise<AuthOutput> {
    const user = await this.userRepository.findOneByEmail(input.email);

    if (!user) {
      throw new BadRequestException({
        message: "E-mail ou senha inválidos.",
        code: "INVALID_EMAIL_OR_PASSWORD",
      });
    }

    const isHashPassword = await this.passwordHasher.compare(input.password, user.passwordHash);

    if (!isHashPassword) {
      throw new BadRequestException({
        message: "E-mail ou senha inválidos.",
        code: "INVALID_EMAIL_OR_PASSWORD",
      });
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenGenerator.generateAccessToken(user.id),
      this.tokenGenerator.generateRefreshToken(user.id),
    ]);

    return { accessToken, refreshToken };
  }
}
