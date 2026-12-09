import type { TestingModule } from "@nestjs/testing"
import { Test } from "@nestjs/testing"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { SignoutUseCase } from "src/modules/auth/application/use-cases/signout.use-case"
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract"
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract"

import { RequestContextService } from "src/shared/context/request-context.service"
import type { SignoutInput } from "../types/signout.type"

describe("SignoutUseCase", () => {
  let signoutUseCase: SignoutUseCase
  let tokenBlacklist: TokenBlacklist
  let tokenVerificator: TokenVerificator

  const mockedInput: SignoutInput = {
    accessToken: "access_token",
    refreshToken: "refresh_token",
  }

  const frozenDate = new Date("2026-01-01T00:00:00Z")

  beforeEach(async () => {
    jest.useFakeTimers()
    jest.setSystemTime(frozenDate)

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SignoutUseCase,
        {
          provide: TokenBlacklist,
          useValue: {
            add: jest.fn(),
          },
        },
        {
          provide: RequestContextService,
          useValue: {
            getUserId: jest.fn().mockReturnValue("user-1"),
          },
        },
        {
          provide: TokenVerificator,
          useValue: {
            verify: jest.fn(),
          },
        },
      ],
    }).compile()

    signoutUseCase = module.get(SignoutUseCase)
    tokenBlacklist = module.get(TokenBlacklist)
    tokenVerificator = module.get(TokenVerificator)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("Deve inicializar corretamente", () => {
    expect(signoutUseCase).toBeDefined()
    expect(tokenBlacklist).toBeDefined()
    expect(tokenVerificator).toBeDefined()
  })

  it("Deve revogar os tokens corretamente", async () => {
    const now = Math.floor(Date.now() / 1000)

    const mockAccessTokenPayload = {
      exp: now + 300,
      iat: now,
      jti: "1000",
      sub: "user-1",
      type: "access" as const,
    }

    const mockRefreshTokenPayload = {
      exp: now + 600,
      iat: now,
      jti: "1500",
      sub: "user-1",
      type: "refresh" as const,
    }

    jest
      .spyOn(tokenVerificator, "verify")
      .mockImplementation(token =>
        Promise.resolve(token === mockedInput.accessToken ? mockAccessTokenPayload : mockRefreshTokenPayload),
      )

    await signoutUseCase.execute(mockedInput)

    expect(tokenVerificator.verify).toHaveBeenCalledTimes(2)
    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockedInput.accessToken)
    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockedInput.refreshToken)

    expect(tokenBlacklist.add).toHaveBeenCalledTimes(2)
    expect(tokenBlacklist.add).toHaveBeenCalledWith(mockAccessTokenPayload.jti, 300)
    expect(tokenBlacklist.add).toHaveBeenCalledWith(mockRefreshTokenPayload.jti, 600)
  })

  it("Deve rejeitar quando os tokens estão trocados e não revogar nada", async () => {
    const now = Math.floor(Date.now() / 1000)

    jest
      .spyOn(tokenVerificator, "verify")
      .mockImplementation(token =>
        Promise.resolve({ exp: now + 300, iat: now, jti: token, sub: "user-1", type: "refresh" as const }),
      )

    await expect(signoutUseCase.execute(mockedInput)).rejects.toBeInstanceOf(InvalidJwtError)

    expect(tokenBlacklist.add).not.toHaveBeenCalled()
  })

  it("Deve rejeitar tokens de outro usuário e não revogar nada", async () => {
    const now = Math.floor(Date.now() / 1000)

    jest
      .spyOn(tokenVerificator, "verify")
      .mockImplementation(token =>
        Promise.resolve(
          token === mockedInput.accessToken
            ? { exp: now + 300, iat: now, jti: "a", sub: "user-2", type: "access" as const }
            : { exp: now + 600, iat: now, jti: "r", sub: "user-2", type: "refresh" as const },
        ),
      )

    await expect(signoutUseCase.execute(mockedInput)).rejects.toBeInstanceOf(InvalidJwtError)

    expect(tokenBlacklist.add).not.toHaveBeenCalled()
  })
})
