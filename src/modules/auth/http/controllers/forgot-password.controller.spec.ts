import { Test, TestingModule } from "@nestjs/testing"
import { ForgotPasswordInput } from "../../application/types/forgot-password.type"
import { ForgotPasswordUseCase } from "../../application/use-cases/forgot-password.use-case"
import { ForgotPasswordController } from "./forgot-password.controller"

describe("ForgotPasswordController", () => {
  let module: TestingModule
  let controller: ForgotPasswordController
  let forgotPasswordUseCaseMock: jest.Mocked<Pick<ForgotPasswordUseCase, "execute">>

  beforeEach(async () => {
    forgotPasswordUseCaseMock = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [ForgotPasswordController],
      providers: [
        {
          provide: ForgotPasswordUseCase,
          useValue: forgotPasswordUseCaseMock,
        },
      ],
    }).compile()

    controller = module.get(ForgotPasswordController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should correctly call ForgotPasswordUseCase", async () => {
    const input: ForgotPasswordInput = {
      email: "user@email.test",
    }

    const forgotPasswordResponse = await controller.handle(input)

    expect(forgotPasswordResponse).toBeUndefined()
    expect(forgotPasswordUseCaseMock.execute).toHaveBeenCalledWith(input)
    expect(forgotPasswordUseCaseMock.execute).toHaveBeenCalledTimes(1)
  })
})
