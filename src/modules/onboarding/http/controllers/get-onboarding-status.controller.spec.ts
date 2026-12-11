import { Test, type TestingModule } from "@nestjs/testing"
import type { GetOnboardingStatusOutput } from "../../application/types/get-onboarding-status.type"
import { GetOnboardingStatusUseCase } from "../../application/use-cases/get-onboarding-status.use-case"
import { GetOnboardingStatusController } from "./get-onboarding-status.controller"

describe("GetOnboardingStatusController", () => {
  let module: TestingModule
  let controller: GetOnboardingStatusController
  let getOnboardingStatusUseCase: jest.Mocked<Pick<GetOnboardingStatusUseCase, "execute">>

  beforeEach(async () => {
    getOnboardingStatusUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetOnboardingStatusController],
      providers: [{ provide: GetOnboardingStatusUseCase, useValue: getOnboardingStatusUseCase }],
    }).compile()

    controller = module.get(GetOnboardingStatusController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the status lookup and return the presented onboarding status", async () => {
    const statusOutput: GetOnboardingStatusOutput = {
      totalSteps: 4,
      totalCompletedSteps: 1,
      totalRemainingSteps: 3,
      isOnboardingCompleted: false,
      statusByStep: {
        profile: { isCompleted: true, isOptional: false },
        dietPreference: { isCompleted: false, isOptional: false },
        workoutPreference: { isCompleted: false, isOptional: false },
        bodyMeasurement: { isCompleted: false, isOptional: true },
      },
    }

    getOnboardingStatusUseCase.execute.mockResolvedValueOnce(statusOutput)

    const result = await controller.handle()

    expect(getOnboardingStatusUseCase.execute).toHaveBeenCalledTimes(1)
    expect(getOnboardingStatusUseCase.execute).toHaveBeenCalledWith()
    expect(result).toStrictEqual({
      onboardingStatus: {
        totalSteps: 4,
        totalCompletedSteps: 1,
        totalRemainingSteps: 3,
        isOnboardingCompleted: false,
        statusByStep: {
          profile: { isCompleted: true, isOptional: false },
          dietPreference: { isCompleted: false, isOptional: false },
          workoutPreference: { isCompleted: false, isOptional: false },
          bodyMeasurement: { isCompleted: false, isOptional: true },
        },
      },
    })
  })
})
