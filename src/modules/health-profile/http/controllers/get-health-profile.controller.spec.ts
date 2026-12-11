import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import type { GetHealthProfileOutput } from "../../application/types/get-health-profile.type"
import { GetHealthProfileUseCase } from "../../application/use-cases/get-health-profile.use-case"
import { GetHealthProfileController } from "./get-health-profile.controller"

describe("GetHealthProfileController", () => {
  let module: TestingModule
  let controller: GetHealthProfileController
  let getHealthProfileUseCase: jest.Mocked<Pick<GetHealthProfileUseCase, "execute">>

  beforeEach(async () => {
    getHealthProfileUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetHealthProfileController],
      providers: [
        {
          provide: GetHealthProfileUseCase,
          useValue: getHealthProfileUseCase,
        },
      ],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(GetHealthProfileController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented health profile", async () => {
    const getOutput: GetHealthProfileOutput = {
      healthProfile: {
        id: "health-profile-1",
        userId: "user-1",
        reproductiveStatus: "PREGNANT",
        pregnancyDueDate: new Date("2027-03-10T00:00:00.000Z"),
        hasDiabetes: false,
        hasKidneyDisease: false,
        fluidRestrictionInMl: 2000,
        consentedAt: new Date("2026-12-01T00:00:00.000Z"),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      unitSystem: "METRIC",
    }

    getHealthProfileUseCase.execute.mockResolvedValueOnce(getOutput)

    const result = await controller.handle()

    expect(getHealthProfileUseCase.execute).toHaveBeenCalledTimes(1)
    expect(result.healthProfile).toStrictEqual({
      unitSystem: "METRIC",
      reproductiveStatus: "PREGNANT",
      pregnancyDueDate: new Date("2027-03-10T00:00:00.000Z"),
      hasDiabetes: false,
      hasKidneyDisease: false,
      fluidRestriction: 2000,
      consentedAt: new Date("2026-12-01T00:00:00.000Z"),
    })
  })
})
