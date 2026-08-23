import { NotFoundException } from "@nestjs/common"
import type { TestingModule } from "@nestjs/testing"
import { Test } from "@nestjs/testing"
import { RefreshTokensUseCase } from "src/modules/auth/application/use-cases/refresh-tokens.use-case"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"

import type { Payload } from "../../../types/payload.type"
import type { RefreshTokensInput } from "../../types/refresh-tokens.types"

describe("RefreshTokensUseCase", () => {
  let refreshTokenUseCase: RefreshTokensUseCase
  let tokenGenerator: TokenGenerator
  let tokenVerificator: TokenVerificator
  let userRepository: UserRepository

  const mockInput: RefreshTokensInput = {
    refreshToken: "refresh_token_1",
  }

  const mockPayload: Payload = {
    sub: "usuario-1",
    exp: 100,
    iat: 100,
    jti: "id-1",
  }

  const mockUser: User = {
    id: mockPayload.sub,
    name: "alison",
    email: "teste@teste.com",
    passwordHash: "12345678aA@",
    hasCompletedOnboarding: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const mockedAccessTokenResult = "access_token_novo"
  const mockedRefreshTokenResult = "refresh_token_novo"

  beforeEach(async () => {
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
    userRepository = module.get(UserRepository)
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

    await expect(refreshTokenUseCase.execute(mockInput)).rejects.toThrow(
      new NotFoundException({
        message: "Usuário não encontrado",
        code: "USER_NOT_FOUND",
      }),
    )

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
    expect(result).toEqual({
      accessToken: mockedAccessTokenResult,
      refreshToken: mockedRefreshTokenResult,
    })
  })
})
