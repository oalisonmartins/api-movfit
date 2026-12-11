import { Test, type TestingModule } from "@nestjs/testing"
import { ActivateDietUseCase } from "../../application/use-cases/activate-diet.use-case"
import { ActivateDietController } from "./activate-diet.controller"

describe("ActivateDietController", () => {
  let module: TestingModule
  let controller: ActivateDietController
  let activateDietUseCase: jest.Mocked<Pick<ActivateDietUseCase, "execute">>

  beforeEach(async () => {
    activateDietUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [ActivateDietController],
      providers: [{ provide: ActivateDietUseCase, useValue: activateDietUseCase }],
    }).compile()

    controller = module.get(ActivateDietController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the diet activation and return no content", async () => {
    activateDietUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle({ dietId: "diet-1" })

    expect(activateDietUseCase.execute).toHaveBeenCalledWith({ dietId: "diet-1" })
    expect(result).toBeUndefined()
  })
})
