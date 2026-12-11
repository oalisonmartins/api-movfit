import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { DeleteHealthProfileUseCase } from "../../application/use-cases/delete-health-profile.use-case"
import { DeleteHealthProfileController } from "./delete-health-profile.controller"

describe("DeleteHealthProfileController", () => {
  let module: TestingModule
  let controller: DeleteHealthProfileController
  let deleteHealthProfileUseCase: jest.Mocked<Pick<DeleteHealthProfileUseCase, "execute">>

  beforeEach(async () => {
    deleteHealthProfileUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [DeleteHealthProfileController],
      providers: [
        {
          provide: DeleteHealthProfileUseCase,
          useValue: deleteHealthProfileUseCase,
        },
      ],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(DeleteHealthProfileController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the removal and return no content", async () => {
    deleteHealthProfileUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle()

    expect(deleteHealthProfileUseCase.execute).toHaveBeenCalledTimes(1)
    expect(result).toBeUndefined()
  })
})
