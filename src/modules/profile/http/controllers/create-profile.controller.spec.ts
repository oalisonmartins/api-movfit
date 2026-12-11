import { Test, type TestingModule } from "@nestjs/testing"
import type { CreateProfileInput, CreateProfileOutput } from "../../application/types/create-profile.type"
import { CreateProfileUseCase } from "../../application/use-cases/create-profile.use-case"
import { CreateProfileController } from "./create-profile.controller"

describe("CreateProfileController", () => {
  let module: TestingModule
  let controller: CreateProfileController
  let createProfileUseCase: jest.Mocked<Pick<CreateProfileUseCase, "execute">>

  beforeEach(async () => {
    createProfileUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [CreateProfileController],
      providers: [{ provide: CreateProfileUseCase, useValue: createProfileUseCase }],
    }).compile()

    controller = module.get(CreateProfileController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate profile creation and return the presented profile", async () => {
    const input: CreateProfileInput = {
      goal: "MAINTENANCE",
      activityLevel: "MODERATELY_ACTIVE",
      biologicalSex: "MALE",
      unitSystem: "METRIC",
      birthDate: new Date("1995-05-10T00:00:00.000Z"),
      height: 178,
      currentWeight: 81.5,
      timezone: "America/Sao_Paulo",
      language: "pt",
      locale: "pt-BR",
    }

    const createOutput: CreateProfileOutput = {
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

    createProfileUseCase.execute.mockResolvedValueOnce(createOutput)

    const result = await controller.handle(input)

    expect(createProfileUseCase.execute).toHaveBeenCalledTimes(1)
    expect(createProfileUseCase.execute).toHaveBeenCalledWith(input)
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
