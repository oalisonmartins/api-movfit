import { Test, type TestingModule } from "@nestjs/testing"
import { DeactivateDietUseCase } from "../../application/use-cases/deactivate-diet.use-case"
import { DeactivateDietController } from "./deactivate-diet.controller"

describe("DeactivateDietController", () => {
  let module: TestingModule
  let controller: DeactivateDietController
  let deactivateDietUseCase: jest.Mocked<Pick<DeactivateDietUseCase, "execute">>

  beforeEach(async () => {
    deactivateDietUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [DeactivateDietController],
      providers: [{ provide: DeactivateDietUseCase, useValue: deactivateDietUseCase }],
    }).compile()

    controller = module.get(DeactivateDietController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the diet deactivation and return no content", async () => {
    deactivateDietUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle({ dietId: "diet-1" })

    expect(deactivateDietUseCase.execute).toHaveBeenCalledWith({ dietId: "diet-1" })
    expect(result).toBeUndefined()
  })
})
