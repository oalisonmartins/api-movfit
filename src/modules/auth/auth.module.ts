import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { JwtModule } from "@nestjs/jwt"
import { PassportModule } from "@nestjs/passport"
import { DatabaseModule } from "src/infra/database/database.module"
import { RefreshTokenUseCase } from "src/modules/auth/application/use-cases/refresh-token.use-case"
import { SigninUseCase } from "src/modules/auth/application/use-cases/signin.use-case"
import { SignoutUseCase } from "src/modules/auth/application/use-cases/signout.use-case"
import { SignupUseCase } from "src/modules/auth/application/use-cases/signup.use-case"
import { PasswordHasher } from "src/modules/auth/domain/contracts/password-hasher.contract"
import { SocialTokenVerifier } from "src/modules/auth/domain/contracts/social-token-verifier.contract"
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract"
import { JwtStrategy } from "src/modules/auth/http/strategies/jwt.strategy"
import { AppleTokenVerifier } from "src/modules/auth/infrastructure/providers/apple-token-verifier.provider"
import { BcryptPasswordHasher } from "src/modules/auth/infrastructure/providers/bcrypt-password-hasher.provider"
import { GoogleTokenVerifier } from "src/modules/auth/infrastructure/providers/google-token-verifier.provider"
import { JwtTokenGenerator } from "src/modules/auth/infrastructure/providers/jwt-token-generator.provider"
import { JwtTokenVerificator } from "src/modules/auth/infrastructure/providers/jwt-token-verificator.provider"
import { MultiProviderSocialTokenVerifier } from "src/modules/auth/infrastructure/providers/multi-provider-social-token-verifier.provider"
import { RedisTokenBlacklist } from "src/modules/auth/infrastructure/providers/redis-token-blacklist.provider"
import { RequestContextService } from "src/shared/context/request-context.service"
import { MailModule } from "../mail/mail.module"
import { UserModule } from "../user/user.module"
import { ChangePasswordUseCase } from "./application/use-cases/change-password.use-case"
import { ForgotPasswordUseCase } from "./application/use-cases/forgot-password.use-case"
import { ResetPasswordUseCase } from "./application/use-cases/reset-password.use-case"
import { SocialSigninUseCase } from "./application/use-cases/social-signin.use-case"
import { UserAuthProviderRepository } from "./domain/repositories/user-auth-provider.repository"
import { ChangePasswordController } from "./http/controllers/change-password.controller"
import { ForgotPasswordController } from "./http/controllers/forgot-password.controller"
import { OpenResetPasswordLinkController } from "./http/controllers/open-reset-password-link.controller"
import { RefreshTokenController } from "./http/controllers/refresh-token.controller"
import { ResetPasswordController } from "./http/controllers/reset-password.controller"
import { SigninController } from "./http/controllers/signin.controller"
import { SignoutController } from "./http/controllers/signout.controller"
import { SignupController } from "./http/controllers/signup.controller"
import { SocialSigninController } from "./http/controllers/social-signin.controller"
import { PrismaUserAuthProviderRepository } from "./infrastructure/repositories/prisma-user-auth-provider.repository"

@Module({
  imports: [
    DatabaseModule,
    UserModule,
    MailModule,
    PassportModule.register({ defaultStrategy: "jwt" }),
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
  ],
  controllers: [
    SignupController,
    SigninController,
    SignoutController,
    RefreshTokenController,
    ChangePasswordController,
    ForgotPasswordController,
    OpenResetPasswordLinkController,
    ResetPasswordController,
    SocialSigninController,
  ],
  providers: [
    SigninUseCase,
    SignupUseCase,
    SignoutUseCase,
    RefreshTokenUseCase,
    ForgotPasswordUseCase,
    ResetPasswordUseCase,
    ChangePasswordUseCase,
    SocialSigninUseCase,
    RequestContextService,
    JwtStrategy,
    AppleTokenVerifier,
    GoogleTokenVerifier,
    { provide: TokenVerificator, useClass: JwtTokenVerificator },
    { provide: TokenGenerator, useClass: JwtTokenGenerator },
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
    { provide: TokenBlacklist, useClass: RedisTokenBlacklist },
    { provide: SocialTokenVerifier, useClass: MultiProviderSocialTokenVerifier },
    { provide: UserAuthProviderRepository, useClass: PrismaUserAuthProviderRepository },
  ],
  exports: [SigninUseCase, SignupUseCase],
})
export class AuthModule {}
