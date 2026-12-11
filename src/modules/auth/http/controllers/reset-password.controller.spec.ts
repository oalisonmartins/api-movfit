import { Test, TestingModule } from "@nestjs/testing"
import { ResetPasswordInput } from "../../application/types/reset-password.type"
import { ResetPasswordUseCase } from "../../application/use-cases/reset-password.use-case"
import { ResetPasswordController } from "./reset-password.controller"

describe("ResetPasswordController", () => {
  let module: TestingModule
  let controller: ResetPasswordController
  let resetPasswordUseCaseMock: jest.Mocked<Pick<ResetPasswordUseCase, "execute">>

  beforeEach(async () => {
    resetPasswordUseCaseMock = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [ResetPasswordController],
      providers: [
        {
          provide: ResetPasswordUseCase,
          useValue: resetPasswordUseCaseMock,
        },
      ],
    }).compile()

    controller = module.get(ResetPasswordController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should correctly call ResetPasswordUseCase", async () => {
    const input: ResetPasswordInput = {
      newPassword: "12345678aA@",
      token: "reset-password-token",
    }

    const result = await controller.handle(input)

    expect(result).toBeUndefined()
    expect(resetPasswordUseCaseMock.execute).toHaveBeenCalledWith(input)
    expect(resetPasswordUseCaseMock.execute).toHaveBeenCalledTimes(1)
  })
})
