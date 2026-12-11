import { Test, type TestingModule } from "@nestjs/testing"
import { DeleteProfileLocationUseCase } from "../../application/use-cases/delete-profile-location.use-case"
import { DeleteProfileLocationController } from "./delete-profile-location.controller"

describe("DeleteProfileLocationController", () => {
  let module: TestingModule
  let controller: DeleteProfileLocationController
  let deleteProfileLocationUseCase: jest.Mocked<Pick<DeleteProfileLocationUseCase, "execute">>

  beforeEach(async () => {
    deleteProfileLocationUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [DeleteProfileLocationController],
      providers: [{ provide: DeleteProfileLocationUseCase, useValue: deleteProfileLocationUseCase }],
    }).compile()

    controller = module.get(DeleteProfileLocationController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the location removal and return no content", async () => {
    deleteProfileLocationUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle()

    expect(deleteProfileLocationUseCase.execute).toHaveBeenCalledTimes(1)
    expect(result).toBeUndefined()
  })
})
