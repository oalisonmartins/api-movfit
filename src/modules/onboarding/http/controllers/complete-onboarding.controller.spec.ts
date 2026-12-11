import { Test, type TestingModule } from "@nestjs/testing"
import { CompleteOnboardingUseCase } from "../../application/use-cases/complete-onboarding.use-case"
import type { CompleteOnboardingRequestDto } from "../dtos/complete-onboarding.dto"
import { CompleteOnboardingController } from "./complete-onboarding.controller"

describe("CompleteOnboardingController", () => {
  let module: TestingModule
  let controller: CompleteOnboardingController
  let completeOnboardingUseCase: jest.Mocked<Pick<CompleteOnboardingUseCase, "execute">>

  beforeEach(async () => {
    completeOnboardingUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [CompleteOnboardingController],
      providers: [{ provide: CompleteOnboardingUseCase, useValue: completeOnboardingUseCase }],
    }).compile()

    controller = module.get(CompleteOnboardingController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the onboarding completion and return no content", async () => {
    const body: CompleteOnboardingRequestDto = {
      profile: {
        goal: "LOSE_FAT",
        activityLevel: "MODERATELY_ACTIVE",
        biologicalSex: "MALE",
        birthDate: new Date("1995-05-10T00:00:00.000Z"),
        currentWeight: 78.4,
        height: 178,
        timezone: "America/Sao_Paulo",
        language: "pt",
        locale: "pt-BR",
        unitSystem: "METRIC",
      },
      dietPreference: { dietType: "STANDARD", mealsPerDay: 4 },
      workoutPreference: {
        experienceLevel: "INTERMEDIATE",
        sessionsDuration: "MEDIUM",
        availableWeekDays: ["MONDAY", "WEDNESDAY"],
        availableTimePerDayInSeconds: 4200,
      },
      bodyMeasurement: { measurements: [{ site: "CHEST", value: 104.5 }] },
    }
    completeOnboardingUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle(body)

    expect(completeOnboardingUseCase.execute).toHaveBeenCalledTimes(1)
    expect(completeOnboardingUseCase.execute).toHaveBeenCalledWith({
      profile: body.profile,
      dietPreference: body.dietPreference,
      workoutPreference: body.workoutPreference,
      measurements: [{ site: "CHEST", value: 104.5 }],
    })
    expect(result).toBeUndefined()
  })
})
