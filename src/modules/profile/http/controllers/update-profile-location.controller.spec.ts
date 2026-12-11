import { Test, type TestingModule } from "@nestjs/testing"
import { UpdateProfileLocationUseCase } from "../../application/use-cases/update-profile-location.use-case"
import { UpdateProfileLocationController } from "./update-profile-location.controller"

describe("UpdateProfileLocationController", () => {
  let module: TestingModule
  let controller: UpdateProfileLocationController
  let updateProfileLocationUseCase: jest.Mocked<Pick<UpdateProfileLocationUseCase, "execute">>

  beforeEach(async () => {
    updateProfileLocationUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [UpdateProfileLocationController],
      providers: [{ provide: UpdateProfileLocationUseCase, useValue: updateProfileLocationUseCase }],
    }).compile()

    controller = module.get(UpdateProfileLocationController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the location update and return no content", async () => {
    updateProfileLocationUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle({ latitude: -23.55, longitude: -46.63 })

    expect(updateProfileLocationUseCase.execute).toHaveBeenCalledTimes(1)
    expect(updateProfileLocationUseCase.execute).toHaveBeenCalledWith({ latitude: -23.55, longitude: -46.63 })
    expect(result).toBeUndefined()
  })
})
