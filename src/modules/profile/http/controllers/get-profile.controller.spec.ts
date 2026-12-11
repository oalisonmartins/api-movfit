import { Test, type TestingModule } from "@nestjs/testing"
import { GetProfileUseCase } from "../../application/use-cases/get-profile.use-case"
import { GetProfileController } from "./get-profile.controller"

describe("GetProfileController", () => {
  let module: TestingModule
  let controller: GetProfileController
  let getProfileUseCase: jest.Mocked<Pick<GetProfileUseCase, "execute">>

  beforeEach(async () => {
    getProfileUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetProfileController],
      providers: [{ provide: GetProfileUseCase, useValue: getProfileUseCase }],
    }).compile()

    controller = module.get(GetProfileController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented profile", async () => {
    const getOutput: Awaited<ReturnType<GetProfileUseCase["execute"]>> = {
      profile: {
        id: "profile-1",
        userId: "user-1",
        goal: "MAINTENANCE",
        activityLevel: "MODERATELY_ACTIVE",
        biologicalSex: "MALE",
        unitSystem: "METRIC",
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

    getProfileUseCase.execute.mockResolvedValueOnce(getOutput)

    const result = await controller.handle()

    expect(getProfileUseCase.execute).toHaveBeenCalledTimes(1)
    expect(result.profile).toStrictEqual({
      id: "profile-1",
      goal: "MAINTENANCE",
      activityLevel: "MODERATELY_ACTIVE",
      biologicalSex: "MALE",
      unitSystem: "METRIC",
      birthDate: new Date("1995-05-10T00:00:00.000Z"),
      height: 178,
      currentWeight: 81.5,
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
