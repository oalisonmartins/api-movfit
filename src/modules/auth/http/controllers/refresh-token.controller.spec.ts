import { Test, TestingModule } from "@nestjs/testing"
import { AuthOutput } from "../../application/types/auth.type"
import { RefreshTokenInput } from "../../application/types/refresh-token.type"
import { RefreshTokenUseCase } from "../../application/use-cases/refresh-token.use-case"
import { RefreshTokenController } from "./refresh-token.controller"

describe("RefreshTokenController", () => {
  let module: TestingModule
  let controller: RefreshTokenController
  let refreshTokenUseCaseMock: jest.Mocked<Pick<RefreshTokenUseCase, "execute">>

  beforeEach(async () => {
    refreshTokenUseCaseMock = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [RefreshTokenController],
      providers: [
        {
          provide: RefreshTokenUseCase,
          useValue: refreshTokenUseCaseMock,
        },
      ],
    }).compile()

    controller = module.get(RefreshTokenController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should correctly call RefreshTokenUseCase", async () => {
    const input: RefreshTokenInput = {
      refreshToken: "refresh-token",
    }

    const output: AuthOutput = {
      accessToken: "access-token",
      refreshToken: "refresh-token",
    }

    refreshTokenUseCaseMock.execute.mockResolvedValueOnce(output)

    const result = await controller.handle(input)

    expect(result).toEqual(output)
    expect(refreshTokenUseCaseMock.execute).toHaveBeenCalledWith(input)
    expect(refreshTokenUseCaseMock.execute).toHaveBeenCalledTimes(1)
  })
})
