import { Test, type TestingModule } from "@nestjs/testing"
import { DeleteUserAccountUseCase } from "../../application/use-cases/delete-user-account.use-case"
import { DeleteUserAccountController } from "./delete-user-account.controller"

describe("DeleteUserAccountController", () => {
  let module: TestingModule
  let controller: DeleteUserAccountController
  let deleteUserAccountUseCase: jest.Mocked<Pick<DeleteUserAccountUseCase, "execute">>

  beforeEach(async () => {
    deleteUserAccountUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [DeleteUserAccountController],
      providers: [
        {
          provide: DeleteUserAccountUseCase,
          useValue: deleteUserAccountUseCase,
        },
      ],
    }).compile()

    controller = module.get(DeleteUserAccountController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the account removal and return no content", async () => {
    deleteUserAccountUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle()

    expect(deleteUserAccountUseCase.execute).toHaveBeenCalledTimes(1)
    expect(result).toBeUndefined()
  })
})
