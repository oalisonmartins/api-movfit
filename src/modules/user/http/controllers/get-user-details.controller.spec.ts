import { Test, type TestingModule } from "@nestjs/testing"
import type { GetUserDetailsOutput } from "../../application/types/get-user-details.type"
import { GetUserDetailsUseCase } from "../../application/use-cases/get-user-details.use-case"
import { GetUserDetailsController } from "./get-user-details.controller"

describe("GetUserDetailsController", () => {
  let module: TestingModule
  let controller: GetUserDetailsController
  let getUserDetailsUseCase: jest.Mocked<Pick<GetUserDetailsUseCase, "execute">>

  beforeEach(async () => {
    getUserDetailsUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetUserDetailsController],
      providers: [
        {
          provide: GetUserDetailsUseCase,
          useValue: getUserDetailsUseCase,
        },
      ],
    }).compile()

    controller = module.get(GetUserDetailsController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented user details", async () => {
    const getOutput: GetUserDetailsOutput = {
      user: {
        id: "user-1",
        name: "Ana Souza",
        email: "ana@example.com",
        passwordHash: null,
        hasCompletedOnboarding: true,
        passwordChangedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      profile: {
        id: "profile-1",
        userId: "user-1",
        goal: "MAINTENANCE",
        activityLevel: "MODERATELY_ACTIVE",
        biologicalSex: "FEMALE",
        unitSystem: "METRIC",
        birthDate: new Date("1996-01-01T00:00:00.000Z"),
        heightInCm: 165,
        currentWeightInKg: 60,
        targetWeightInKg: null,
        bodyFatPercentage: null,
        sweatLevel: null,
        weightChangePace: null,
        targetDate: null,
        approximateLatitude: null,
        approximateLongitude: null,
        locationUpdatedAt: null,
        timezone: "America/Sao_Paulo",
        language: "pt",
        locale: "pt-BR",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    }

    getUserDetailsUseCase.execute.mockResolvedValueOnce(getOutput)

    const result = await controller.handle()

    expect(getUserDetailsUseCase.execute).toHaveBeenCalledTimes(1)
    expect(result).toStrictEqual({
      user: {
        id: "user-1",
        email: "ana@example.com",
        name: "Ana Souza",
        hasCompletedOnboarding: true,
        hasPassword: false,
        profile: {
          locale: "pt-BR",
          timezone: "America/Sao_Paulo",
          language: "pt",
        },
      },
    })
  })
})
