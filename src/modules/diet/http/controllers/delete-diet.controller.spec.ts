import { Test, type TestingModule } from "@nestjs/testing"
import { DeleteDietUseCase } from "../../application/use-cases/delete-diet.use-case"
import { DeleteDietController } from "./delete-diet.controller"

describe("DeleteDietController", () => {
  let module: TestingModule
  let controller: DeleteDietController
  let deleteDietUseCase: jest.Mocked<Pick<DeleteDietUseCase, "execute">>

  beforeEach(async () => {
    deleteDietUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [DeleteDietController],
      providers: [{ provide: DeleteDietUseCase, useValue: deleteDietUseCase }],
    }).compile()

    controller = module.get(DeleteDietController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the diet removal and return no content", async () => {
    deleteDietUseCase.execute.mockResolvedValueOnce({ dietId: "diet-1" })

    const result = await controller.handle({ dietId: "diet-1" })

    expect(deleteDietUseCase.execute).toHaveBeenCalledWith({ dietId: "diet-1" })
    expect(result).toBeUndefined()
  })
})
