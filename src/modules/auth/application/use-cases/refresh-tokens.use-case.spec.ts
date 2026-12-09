import type { TestingModule } from "@nestjs/testing"
import { Test } from "@nestjs/testing"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { RevokedJwtError } from "src/application/errors/revoked-jwt.error"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { RefreshTokensUseCase } from "src/modules/auth/application/use-cases/refresh-tokens.use-case"
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import type { Payload } from "../../types/payload.type"
import type { RefreshTokensInput } from "../types/refresh-tokens.type"

describe("RefreshTokensUseCase", () => {
  let refreshTokenUseCase: RefreshTokensUseCase
  let tokenGenerator: TokenGenerator
  let tokenVerificator: TokenVerificator
  let tokenBlacklist: TokenBlacklist
  let userRepository: UserRepository

  const mockInput: RefreshTokensInput = {
    refreshToken: "refresh_token_1",
  }

  const frozenDate = new Date("2026-01-01T00:00:00Z")
  const now = Math.floor(frozenDate.getTime() / 1000)

  const mockPayload: Payload = {
    sub: "usuario-1",
    exp: now + 600,
    iat: now,
    jti: "id-1",
    type: "refresh",
  }

  const mockUser: User = {
    id: mockPayload.sub,
    name: "alison",
    email: "teste@teste.com",
    passwordHash: "12345678aA@",
    hasCompletedOnboarding: true,
    lastWeightReminderSentAt: null,
    passwordChangedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const mockedAccessTokenResult = "access_token_novo"
  const mockedRefreshTokenResult = "refresh_token_novo"

  beforeEach(async () => {
    jest.useFakeTimers()
    jest.setSystemTime(frozenDate)

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RefreshTokensUseCase,
        {
          provide: TokenGenerator,
          useValue: {
            generateAccessToken: jest.fn(),
            generateRefreshToken: jest.fn(),
          },
        },
        {
          provide: TokenVerificator,
          useValue: {
            verify: jest.fn(),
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
            findOneById: jest.fn(),
          },
        },
      ],
    }).compile()

    refreshTokenUseCase = module.get(RefreshTokensUseCase)
    tokenGenerator = module.get(TokenGenerator)
    tokenVerificator = module.get(TokenVerificator)
    tokenBlacklist = module.get(TokenBlacklist)
    userRepository = module.get(UserRepository)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("Deve inicializar corretamente", () => {
    expect(refreshTokenUseCase).toBeDefined()
    expect(tokenGenerator).toBeDefined()
    expect(tokenVerificator).toBeDefined()
    expect(userRepository).toBeDefined()
  })

  it("Deve lançar erro para usuário não encontrado", async () => {
    jest.spyOn(tokenVerificator, "verify").mockResolvedValue(mockPayload)
    jest.spyOn(userRepository, "findOneById").mockResolvedValue(null)

    await expect(refreshTokenUseCase.execute(mockInput)).rejects.toThrow(new UserNotFoundError())

    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockInput.refreshToken)
    expect(userRepository.findOneById).toHaveBeenCalledWith(mockPayload.sub)
    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
    expect(tokenGenerator.generateRefreshToken).not.toHaveBeenCalled()
  })

  it("Deve gerar os tokens corretamente", async () => {
    jest.spyOn(tokenVerificator, "verify").mockResolvedValue(mockPayload)
    jest.spyOn(userRepository, "findOneById").mockResolvedValue(mockUser)
    jest.spyOn(tokenGenerator, "generateAccessToken").mockResolvedValue(mockedAccessTokenResult)
    jest.spyOn(tokenGenerator, "generateRefreshToken").mockResolvedValue(mockedRefreshTokenResult)

    const result = await refreshTokenUseCase.execute(mockInput)

    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockInput.refreshToken)
    expect(userRepository.findOneById).toHaveBeenCalledWith(mockPayload.sub)
    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledWith(mockPayload.sub)
    expect(tokenGenerator.generateRefreshToken).toHaveBeenCalledWith(mockPayload.sub)
    expect(tokenBlacklist.claim).toHaveBeenCalledWith(mockPayload.jti, 600)
    expect(result).toEqual({
      accessToken: mockedAccessTokenResult,
      refreshToken: mockedRefreshTokenResult,
    })
  })

  it("Deve rejeitar token de redefinição de senha", async () => {
    jest.spyOn(tokenVerificator, "verify").mockResolvedValue({ ...mockPayload, purpose: "password_reset" })

    await expect(refreshTokenUseCase.execute(mockInput)).rejects.toBeInstanceOf(InvalidJwtError)

    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
  })

  it("Deve rejeitar access token enviado ao refresh", async () => {
    jest.spyOn(tokenVerificator, "verify").mockResolvedValue({ ...mockPayload, type: "access" })

    await expect(refreshTokenUseCase.execute(mockInput)).rejects.toBeInstanceOf(InvalidJwtError)

    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
    expect(tokenBlacklist.claim).not.toHaveBeenCalled()
  })

  it("Deve rejeitar refresh token revogado", async () => {
    jest.spyOn(tokenVerificator, "verify").mockResolvedValue(mockPayload)
    jest.spyOn(userRepository, "findOneById").mockResolvedValue(mockUser)
    jest.spyOn(tokenBlacklist, "claim").mockResolvedValue(false)

    await expect(refreshTokenUseCase.execute(mockInput)).rejects.toBeInstanceOf(RevokedJwtError)

    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
  })

  it("Deve aceitar apenas um de dois usos simultâneos do mesmo refresh token", async () => {
    const claimed = new Set<string>()
    jest.spyOn(tokenBlacklist, "claim").mockImplementation(async jti => {
      await Promise.resolve()
      if (claimed.has(jti)) return false
      claimed.add(jti)
      return true
    })
    jest.spyOn(tokenVerificator, "verify").mockResolvedValue(mockPayload)
    jest.spyOn(userRepository, "findOneById").mockResolvedValue(mockUser)
    jest.spyOn(tokenGenerator, "generateAccessToken").mockResolvedValue(mockedAccessTokenResult)
    jest.spyOn(tokenGenerator, "generateRefreshToken").mockResolvedValue(mockedRefreshTokenResult)

    const results = await Promise.allSettled([
      refreshTokenUseCase.execute(mockInput),
      refreshTokenUseCase.execute(mockInput),
    ])

    expect(results.filter(r => r.status === "fulfilled")).toHaveLength(1)
    expect(results.filter(r => r.status === "rejected")).toHaveLength(1)
    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledTimes(1)
  })

  it("Deve rejeitar refresh token emitido antes da troca de senha", async () => {
    jest.spyOn(tokenVerificator, "verify").mockResolvedValue(mockPayload)
    jest
      .spyOn(userRepository, "findOneById")
      .mockResolvedValue({ ...mockUser, passwordChangedAt: new Date((now + 1) * 1000) })

    await expect(refreshTokenUseCase.execute(mockInput)).rejects.toBeInstanceOf(RevokedJwtError)

    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
    expect(tokenBlacklist.claim).not.toHaveBeenCalled()
  })
})
