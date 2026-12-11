import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import type {
  UpsertHealthProfileInput,
  UpsertHealthProfileOutput,
} from "../../application/types/upsert-health-profile.type"
import { UpsertHealthProfileUseCase } from "../../application/use-cases/upsert-health-profile.use-case"
import { UpsertHealthProfileController } from "./upsert-health-profile.controller"

describe("UpsertHealthProfileController", () => {
  let module: TestingModule
  let controller: UpsertHealthProfileController
  let upsertHealthProfileUseCase: jest.Mocked<Pick<UpsertHealthProfileUseCase, "execute">>

  beforeEach(async () => {
    upsertHealthProfileUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [UpsertHealthProfileController],
      providers: [
        {
          provide: UpsertHealthProfileUseCase,
          useValue: upsertHealthProfileUseCase,
        },
      ],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(UpsertHealthProfileController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the upsert and return the presented health profile", async () => {
    const input: UpsertHealthProfileInput = {
      hasConsented: true,
      reproductiveStatus: "PREGNANT",
      pregnancyDueDate: new Date("2027-03-10T00:00:00.000Z"),
      hasDiabetes: false,
      hasKidneyDisease: false,
      fluidRestriction: 2000,
    }
    const upsertOutput: UpsertHealthProfileOutput = {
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

    upsertHealthProfileUseCase.execute.mockResolvedValueOnce(upsertOutput)

    const result = await controller.handle(input)

    expect(upsertHealthProfileUseCase.execute).toHaveBeenCalledTimes(1)
    expect(upsertHealthProfileUseCase.execute).toHaveBeenCalledWith(input)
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
