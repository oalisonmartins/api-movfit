import { ValidationPipe } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify"
import { Test } from "@nestjs/testing"
import { InvalidSocialTokenError } from "src/modules/auth/application/errors/invalid-social-token.error"
import { ChangePasswordUseCase } from "src/modules/auth/application/use-cases/change-password.use-case"
import { ForgotPasswordUseCase } from "src/modules/auth/application/use-cases/forgot-password.use-case"
import { RefreshTokensUseCase } from "src/modules/auth/application/use-cases/refresh-tokens.use-case"
import { ResetPasswordUseCase } from "src/modules/auth/application/use-cases/reset-password.use-case"
import { SigninUseCase } from "src/modules/auth/application/use-cases/signin.use-case"
import { SigninWithSocialProviderUseCase } from "src/modules/auth/application/use-cases/signin-with-social-provider.use-case"
import { SignoutUseCase } from "src/modules/auth/application/use-cases/signout.use-case"
import { SignupUseCase } from "src/modules/auth/application/use-cases/signup.use-case"
import { SocialTokenVerifier } from "src/modules/auth/domain/contracts/social-token-verifier.contract"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import type { SocialIdentity } from "src/modules/auth/domain/contracts/types/social-identity.type"
import type { VerifySocialTokenInput } from "src/modules/auth/domain/contracts/types/verify-social-token.type"
import type { UserAuthProvider } from "src/modules/auth/domain/entities/user-auth-provider.entity"
import type {
  CreateUserAuthProviderInput,
  FindUserAuthProviderInput,
} from "src/modules/auth/domain/repositories/types/user-auth-provider-repository.type"
import { UserAuthProviderRepository } from "src/modules/auth/domain/repositories/user-auth-provider.repository"
import { AuthController } from "src/modules/auth/http/auth.controller"
import type { CreateUserInput } from "src/modules/user/application/types/create-user.type"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import request from "supertest"
import { HttpExceptionFilter } from "../src/http/filters/http-exception.filter"

const identitiesByToken: Record<string, SocialIdentity> = {
  "google-valid-token": {
    providerUserId: "google-user-1",
    email: "maria@gmail.com",
    isEmailVerified: true,
    name: "Maria Google",
  },
  "apple-unverified-token": {
    providerUserId: "apple-user-1",
    email: "maria@icloud.com",
    isEmailVerified: false,
    name: null,
  },
}

class FakeSocialTokenVerifier extends SocialTokenVerifier {
  async verify({ identityToken }: VerifySocialTokenInput): Promise<SocialIdentity> {
    const identity = identitiesByToken[identityToken]

    if (!identity) {
      throw new InvalidSocialTokenError()
    }

    return identity
  }
}

class InMemoryUserRepository {
  readonly users: User[] = []

  async create(input: CreateUserInput): Promise<User> {
    const user: User = {
      id: `user-${this.users.length + 1}`,
      name: input.name,
      email: input.email,
      passwordHash: input.password ?? null,
      hasCompletedOnboarding: false,
      lastWeightReminderSentAt: null,
      passwordChangedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.users.push(user)
    return user
  }

  async findOneById(userId: string): Promise<User | null> {
    return this.users.find(user => user.id === userId) ?? null
  }

  async clearPassword(userId: string): Promise<void> {
    const user = this.users.find(item => item.id === userId)

    if (user) {
      user.passwordHash = null
    }
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return this.users.find(user => user.email === email) ?? null
  }
}

class InMemoryUserAuthProviderRepository extends UserAuthProviderRepository {
  readonly userAuthProviders: UserAuthProvider[] = []

  async findOne({ provider, providerUserId }: FindUserAuthProviderInput): Promise<UserAuthProvider | null> {
    return (
      this.userAuthProviders.find(
        userAuthProvider =>
          userAuthProvider.provider === provider && userAuthProvider.providerUserId === providerUserId,
      ) ?? null
    )
  }

  async create(input: CreateUserAuthProviderInput): Promise<UserAuthProvider> {
    const userAuthProvider: UserAuthProvider = {
      id: `link-${this.userAuthProviders.length + 1}`,
      ...input,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.userAuthProviders.push(userAuthProvider)
    return userAuthProvider
  }
}

describe("POST /auth/social (e2e)", () => {
  let app: NestFastifyApplication
  let userRepository: InMemoryUserRepository
  let userAuthProviderRepository: InMemoryUserAuthProviderRepository

  beforeEach(async () => {
    userRepository = new InMemoryUserRepository()
    userAuthProviderRepository = new InMemoryUserAuthProviderRepository()

    const unusedUseCase = { execute: jest.fn() }

    const module = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        SigninWithSocialProviderUseCase,
        { provide: SocialTokenVerifier, useClass: FakeSocialTokenVerifier },
        { provide: UserRepository, useValue: userRepository },
        { provide: UserAuthProviderRepository, useValue: userAuthProviderRepository },
        {
          provide: TokenGenerator,
          useValue: {
            generateAccessToken: async (userId: string) => `access-${userId}`,
            generateRefreshToken: async (userId: string) => `refresh-${userId}`,
          },
        },
        {
          provide: TransactionRunner,
          useValue: { run: (callback: () => Promise<unknown>) => callback() },
        },
        { provide: SigninUseCase, useValue: unusedUseCase },
        { provide: SignupUseCase, useValue: unusedUseCase },
        { provide: SignoutUseCase, useValue: unusedUseCase },
        { provide: RefreshTokensUseCase, useValue: unusedUseCase },
        { provide: ForgotPasswordUseCase, useValue: unusedUseCase },
        { provide: ResetPasswordUseCase, useValue: unusedUseCase },
        { provide: ChangePasswordUseCase, useValue: unusedUseCase },
        { provide: ConfigService, useValue: { getOrThrow: jest.fn() } },
      ],
    }).compile()

    app = module.createNestApplication<NestFastifyApplication>(new FastifyAdapter())
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
    app.useGlobalFilters(new HttpExceptionFilter())

    await app.init()
    await app.getHttpAdapter().getInstance().ready()
  })

  afterEach(async () => {
    await app.close()
  })

  it("creates a passwordless account on the first sign in and reuses it afterwards", async () => {
    const firstResponse = await request(app.getHttpServer())
      .post("/auth/social")
      .send({ provider: "GOOGLE", identityToken: "google-valid-token" })

    expect(firstResponse.status).toBe(201)
    expect(firstResponse.body).toEqual({ accessToken: "access-user-1", refreshToken: "refresh-user-1" })
    expect(userRepository.users).toHaveLength(1)
    expect(userRepository.users[0]).toMatchObject({ name: "Maria Google", passwordHash: null })

    const secondResponse = await request(app.getHttpServer())
      .post("/auth/social")
      .send({ provider: "GOOGLE", identityToken: "google-valid-token" })

    expect(secondResponse.status).toBe(201)
    expect(userRepository.users).toHaveLength(1)
    expect(userAuthProviderRepository.userAuthProviders).toHaveLength(1)
  })

  it("answers 401 INVALID_SOCIAL_TOKEN for a token the provider rejects", async () => {
    const response = await request(app.getHttpServer())
      .post("/auth/social")
      .send({ provider: "APPLE", identityToken: "forged-token" })

    expect(response.status).toBe(401)
    expect(response.body.code).toBe("INVALID_SOCIAL_TOKEN")
  })

  it("answers 403 SOCIAL_EMAIL_NOT_VERIFIED when the provider did not verify the email", async () => {
    const response = await request(app.getHttpServer())
      .post("/auth/social")
      .send({ provider: "APPLE", identityToken: "apple-unverified-token", name: "Maria" })

    expect(response.status).toBe(403)
    expect(response.body.code).toBe("SOCIAL_EMAIL_NOT_VERIFIED")
  })

  it("answers 400 for an unknown provider", async () => {
    const response = await request(app.getHttpServer())
      .post("/auth/social")
      .send({ provider: "FACEBOOK", identityToken: "google-valid-token" })

    expect(response.status).toBe(400)
  })
})
