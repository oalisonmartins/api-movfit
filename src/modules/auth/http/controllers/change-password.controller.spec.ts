import { Test, TestingModule } from "@nestjs/testing"
import { AuthOutput } from "../../application/types/auth.type"
import { ChangePasswordInput } from "../../application/types/change-password.type"
import { ChangePasswordUseCase } from "../../application/use-cases/change-password.use-case"
import { ChangePasswordController } from "./change-password.controller"

describe("ChangePasswordController", () => {
  let module: TestingModule
  let controller: ChangePasswordController
  let changePasswordUseCaseMock: jest.Mocked<Pick<ChangePasswordUseCase, "execute">>

  beforeEach(async () => {
    changePasswordUseCaseMock = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [ChangePasswordController],
      providers: [
        {
          provide: ChangePasswordUseCase,
          useValue: changePasswordUseCaseMock,
        },
      ],
    }).compile()

    controller = module.get(ChangePasswordController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should correctly call ChangePasswordUseCase", async () => {
    const input: ChangePasswordInput = {
      currentPassword: "12345678aA@",
      newPassword: "87654321aA@",
    }

    const output: AuthOutput = {
      accessToken: "access-token",
      refreshToken: "refresh-token",
    }

    changePasswordUseCaseMock.execute.mockResolvedValueOnce(output)

    const result = await controller.handle(input)

    expect(result).toEqual(output)
    expect(changePasswordUseCaseMock.execute).toHaveBeenCalledWith(input)
    expect(changePasswordUseCaseMock.execute).toHaveBeenCalledTimes(1)
  })
})
