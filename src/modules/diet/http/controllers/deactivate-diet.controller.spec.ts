import { Test, type TestingModule } from "@nestjs/testing"
import { DeactivateDietsUseCase } from "../../application/use-cases/deactivate-diets.use-case"
import { DeactivateDietController } from "./deactivate-diet.controller"

describe("DeactivateDietController", () => {
  let module: TestingModule
  let controller: DeactivateDietController
  let deactivateDietsUseCase: jest.Mocked<Pick<DeactivateDietsUseCase, "execute">>

  beforeEach(async () => {
    deactivateDietsUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [DeactivateDietController],
      providers: [{ provide: DeactivateDietsUseCase, useValue: deactivateDietsUseCase }],
    }).compile()

    controller = module.get(DeactivateDietController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the active diets deactivation and return no content", async () => {
    deactivateDietsUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle()

    expect(deactivateDietsUseCase.execute).toHaveBeenCalledTimes(1)
    expect(result).toBeUndefined()
  })
})
