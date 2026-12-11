import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import type { UpdateProfileOutput } from "../../application/types/update-profile.type"
import { UpdateProfileUseCase } from "../../application/use-cases/update-profile.use-case"
import { UpdateProfileController } from "./update-profile.controller"

describe("UpdateProfileController", () => {
  let module: TestingModule
  let controller: UpdateProfileController
  let updateProfileUseCase: jest.Mocked<Pick<UpdateProfileUseCase, "execute">>

  beforeEach(async () => {
    updateProfileUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [UpdateProfileController],
      providers: [{ provide: UpdateProfileUseCase, useValue: updateProfileUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(UpdateProfileController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate profile update and return the presented profile", async () => {
    const updateOutput: UpdateProfileOutput = {
      profile: {
        id: "profile-1",
        userId: "user-1",
        goal: "MAINTENANCE",
        activityLevel: "MODERATELY_ACTIVE",
        biologicalSex: "MALE",
        unitSystem: "IMPERIAL",
        birthDate: new Date("1995-05-10T00:00:00.000Z"),
        heightInCm: 178,
        currentWeightInKg: 81.5,
        timezone: "America/Sao_Paulo",
        language: "pt",
        locale: "pt-BR",
        targetWeightInKg: null,
        bodyFatPercentage: null,
        locationUpdatedAt: null,
        sweatLevel: null,
        targetDate: null,
        weightChangePace: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        approximateLatitude: null,
        approximateLongitude: null,
      },
    }

    updateProfileUseCase.execute.mockResolvedValueOnce(updateOutput)

    const result = await controller.handle({ unitSystem: "IMPERIAL" })

    expect(updateProfileUseCase.execute).toHaveBeenCalledTimes(1)
    expect(updateProfileUseCase.execute).toHaveBeenCalledWith({ unitSystem: "IMPERIAL" })
    expect(result.profile).toStrictEqual({
      id: "profile-1",
      goal: "MAINTENANCE",
      activityLevel: "MODERATELY_ACTIVE",
      biologicalSex: "MALE",
      unitSystem: "IMPERIAL",
      birthDate: new Date("1995-05-10T00:00:00.000Z"),
      height: 70,
      currentWeight: expect.closeTo(179.68, 2),
      targetWeight: null,
      timezone: "America/Sao_Paulo",
      language: "pt",
      locale: "pt-BR",
      bodyFatPercentage: null,
      sweatLevel: null,
      weightChangePace: null,
      targetDate: null,
      locationUpdatedAt: null,
    })
  })
})
