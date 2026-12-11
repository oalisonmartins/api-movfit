import { Test, TestingModule } from "@nestjs/testing"
import { AuthOutput } from "../../application/types/auth.type"
import { SigninInput } from "../../application/types/signin.type"
import { SigninUseCase } from "../../application/use-cases/signin.use-case"
import { SigninController } from "./signin.controller"

describe("SigninController", () => {
  let module: TestingModule
  let controller: SigninController
  let signinUseCaseMock: jest.Mocked<Pick<SigninUseCase, "execute">>

  beforeEach(async () => {
    signinUseCaseMock = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [SigninController],
      providers: [
        {
          provide: SigninUseCase,
          useValue: signinUseCaseMock,
        },
      ],
    }).compile()

    controller = module.get(SigninController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should correctly call SigninUseCase", async () => {
    const input: SigninInput = {
      email: "user@email.test",
      password: "12345678aA@",
    }

    const output: AuthOutput = {
      accessToken: "access-token",
      refreshToken: "refresh-token",
    }

    signinUseCaseMock.execute.mockResolvedValueOnce(output)

    const result = await controller.handle(input)

    expect(result).toEqual(output)
    expect(signinUseCaseMock.execute).toHaveBeenCalledWith(input)
    expect(signinUseCaseMock.execute).toHaveBeenCalledTimes(1)
  })
})
