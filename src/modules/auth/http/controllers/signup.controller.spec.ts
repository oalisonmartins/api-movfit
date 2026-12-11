import { Test, TestingModule } from "@nestjs/testing"
import { AuthOutput } from "../../application/types/auth.type"
import { SignupInput } from "../../application/types/signup.type"
import { SignupUseCase } from "../../application/use-cases/signup.use-case"
import { SignupController } from "./signup.controller"

describe("SignupController", () => {
  let module: TestingModule
  let controller: SignupController
  let signupUseCaseMock: jest.Mocked<Pick<SignupUseCase, "execute">>

  beforeEach(async () => {
    signupUseCaseMock = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [SignupController],
      providers: [
        {
          provide: SignupUseCase,
          useValue: signupUseCaseMock,
        },
      ],
    }).compile()

    controller = module.get(SignupController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should correctly call SignupUseCase", async () => {
    const input: SignupInput = {
      name: "User",
      email: "user@email.test",
      password: "12345678aA@",
    }

    const output: AuthOutput = {
      accessToken: "access-token",
      refreshToken: "refresh-token",
    }

    signupUseCaseMock.execute.mockResolvedValueOnce(output)

    const result = await controller.handle(input)

    expect(result).toEqual(output)
    expect(signupUseCaseMock.execute).toHaveBeenCalledWith(input)
    expect(signupUseCaseMock.execute).toHaveBeenCalledTimes(1)
  })
})
