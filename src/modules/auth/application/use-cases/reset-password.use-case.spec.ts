import type { TestingModule } from "@nestjs/testing"
import { Test } from "@nestjs/testing"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { RevokedJwtError } from "src/application/errors/revoked-jwt.error"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { ResetPasswordUseCase } from "src/modules/auth/application/use-cases/reset-password.use-case"
import { PasswordHasher } from "src/modules/auth/domain/contracts/password-hasher.contract"
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract"
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract"
import type { Payload } from "src/modules/auth/types/payload.type"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import type { ResetPasswordInput } from "../types/reset-password.type"

describe("ResetPasswordUseCase", () => {
  let resetPasswordUseCase: ResetPasswordUseCase
  let tokenVerificator: TokenVerificator
  let tokenBlacklist: TokenBlacklist
  let userRepository: UserRepository
  let passwordHasher: PasswordHasher

  const frozenDate = new Date("2026-01-01T00:00:00Z")
  const now = Math.floor(frozenDate.getTime() / 1000)

  const mockedInput: ResetPasswordInput = {
    token: "password_reset_token",
    newPassword: "87654321aA@",
  }

  const mockedPayload: Payload = {
    sub: "user-1",
    jti: "jti-1",
    iat: now,
    exp: now + 900,
    purpose: "password_reset",
  }

  const mockedUser: User = {
    id: "user-1",
    name: "user",
    email: "user@email.test",
    passwordHash: "hash_antigo",
    hasCompletedOnboarding: true,
    lastWeightReminderSentAt: null,
    passwordChangedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  beforeEach(async () => {
    jest.useFakeTimers()
    jest.setSystemTime(frozenDate)

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResetPasswordUseCase,
        {
          provide: TokenVerificator,
          useValue: {
            verify: jest.fn().mockResolvedValue(mockedPayload),
          },
        },
        {
          provide: TokenBlacklist,
          useValue: {
            claim: jest.fn().mockResolvedValue(true),
          },
        },
        {
          provide: UserRepository,
          useValue: {
            findOneById: jest.fn().mockResolvedValue(mockedUser),
            changePassword: jest.fn(),
          },
        },
        {
          provide: PasswordHasher,
          useValue: {
            hash: jest.fn().mockResolvedValue("hash_novo"),
          },
        },
      ],
    }).compile()

    resetPasswordUseCase = module.get(ResetPasswordUseCase)
    tokenVerificator = module.get(TokenVerificator)
    tokenBlacklist = module.get(TokenBlacklist)
    userRepository = module.get(UserRepository)
    passwordHasher = module.get(PasswordHasher)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("Deve trocar a senha e revogar o token até a expiração", async () => {
    await resetPasswordUseCase.execute(mockedInput)

    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockedInput.token)
    expect(passwordHasher.hash).toHaveBeenCalledWith(mockedInput.newPassword)
    expect(userRepository.changePassword).toHaveBeenCalledWith(mockedUser.id, "hash_novo")
    expect(tokenBlacklist.claim).toHaveBeenCalledWith(mockedPayload.jti, 900)
  })

  it.each([
    { label: "sem purpose", purpose: undefined },
    { label: "com outro purpose", purpose: "other" },
  ])("Deve rejeitar token $label", async ({ purpose }) => {
    jest.spyOn(tokenVerificator, "verify").mockResolvedValue({ ...mockedPayload, purpose })

    await expect(resetPasswordUseCase.execute(mockedInput)).rejects.toBeInstanceOf(InvalidJwtError)

    expect(userRepository.changePassword).not.toHaveBeenCalled()
  })

  it("Deve rejeitar token já utilizado", async () => {
    jest.spyOn(tokenBlacklist, "claim").mockResolvedValue(false)

    await expect(resetPasswordUseCase.execute(mockedInput)).rejects.toBeInstanceOf(RevokedJwtError)

    expect(userRepository.changePassword).not.toHaveBeenCalled()
  })

  it("Deve aceitar apenas um de dois usos simultâneos do mesmo token", async () => {
    const claimed = new Set<string>()
    jest.spyOn(tokenBlacklist, "claim").mockImplementation(async jti => {
      await Promise.resolve()
      if (claimed.has(jti)) return false
      claimed.add(jti)
      return true
    })

    const results = await Promise.allSettled([
      resetPasswordUseCase.execute(mockedInput),
      resetPasswordUseCase.execute(mockedInput),
    ])

    expect(results.filter(r => r.status === "fulfilled")).toHaveLength(1)
    expect(results.filter(r => r.status === "rejected")).toHaveLength(1)
    expect(userRepository.changePassword).toHaveBeenCalledTimes(1)
  })

  it("Deve rejeitar token emitido antes da última troca de senha", async () => {
    jest
      .spyOn(userRepository, "findOneById")
      .mockResolvedValue({ ...mockedUser, passwordChangedAt: new Date((now + 1) * 1000) })

    await expect(resetPasswordUseCase.execute(mockedInput)).rejects.toBeInstanceOf(RevokedJwtError)

    expect(userRepository.changePassword).not.toHaveBeenCalled()
  })

  it("Deve lançar UserNotFoundError quando o usuário não existe", async () => {
    jest.spyOn(userRepository, "findOneById").mockResolvedValue(null)

    await expect(resetPasswordUseCase.execute(mockedInput)).rejects.toBeInstanceOf(UserNotFoundError)

    expect(userRepository.changePassword).not.toHaveBeenCalled()
    expect(tokenBlacklist.claim).not.toHaveBeenCalled()
  })
})
