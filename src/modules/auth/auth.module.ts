import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { RefreshTokensUsecase } from "src/modules/auth/application/usecases/refresh-tokens.usecase";
import { SigninUsecase } from "src/modules/auth/application/usecases/signin.usecase";
import { SignoutUsecase } from "src/modules/auth/application/usecases/signout.usecase";
import { SignupUsecase } from "src/modules/auth/application/usecases/signup.usecase";
import { PasswordHasher } from "src/modules/auth/domain/contracts/password-hasher.contract";
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract";
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract";
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract";
import { AuthController } from "src/modules/auth/http/auth.controller";
import { JwtStrategy } from "src/modules/auth/http/strategies/jwt.strategy";
import { BcryptPasswordHasher } from "src/modules/auth/infrastructure/providers/bcrypt-password-hasher.provider";
import { JwtTokenGenerator } from "src/modules/auth/infrastructure/providers/jwt-token-generator.provider";
import { JwtTokenVerificator } from "src/modules/auth/infrastructure/providers/jwt-token-verificator.provider";
import { RedisTokenBlacklist } from "src/modules/auth/infrastructure/providers/redis-token-blacklist.provider";

import { UserModule } from "../user/user.module";

@Module({
  imports: [
    PassportModule.register({
      defaultStrategy: "jwt",
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow("JWT_SECRET"),
        signOptions: {
          issuer: config.getOrThrow("JWT_TOKEN_ISSUER"),
          audience: config.getOrThrow("JWT_TOKEN_AUDIENCE"),
          expiresIn: config.getOrThrow("JWT_TOKEN_TTL"),
        },
        verifyOptions: {
          issuer: config.getOrThrow("JWT_TOKEN_ISSUER"),
          audience: config.getOrThrow("JWT_TOKEN_AUDIENCE"),
          ignoreExpiration: false,
        },
      }),
      inject: [ConfigService],
    }),
    UserModule,
  ],
  controllers: [AuthController],
  providers: [
    SigninUsecase,
    SignupUsecase,
    SignoutUsecase,
    RefreshTokensUsecase,
    JwtStrategy,
    {
      provide: TokenVerificator,
      useClass: JwtTokenVerificator,
    },
    {
      provide: TokenGenerator,
      useClass: JwtTokenGenerator,
    },
    {
      provide: PasswordHasher,
      useClass: BcryptPasswordHasher,
    },
    {
      provide: TokenBlacklist,
      useClass: RedisTokenBlacklist,
    },
  ],
  exports: [SigninUsecase, SignupUsecase],
})
export class AuthModule {}
