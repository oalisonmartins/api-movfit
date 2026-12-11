import { Injectable } from "@nestjs/common"
import { BodyMeasurementLogRepository } from "src/modules/body-measurement/domain/repositories/body-measurement-log.repository"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"

import { OnboardingService } from "../services/onboarding.service"
import type { GetOnboardingStatusOutput, OnboardingStatusByStep } from "../types/get-onboarding-status.type"

@Injectable()
export class GetOnboardingStatusUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly bodyMeasurementLogRepository: BodyMeasurementLogRepository,
    private readonly onboardingService: OnboardingService,
    private readonly requestContext: RequestContextService,
  ) {}

  // TODO: Melhorar rota de onboarding-status, p/ facilitar consumo pelo front.
  async execute(): Promise<GetOnboardingStatusOutput> {
    const userId = this.requestContext.getUserId()
    const isOnboardingCompleted = await this.onboardingService.hasCompleted(userId)

    const steps = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
      this.bodyMeasurementLogRepository.findLatestByUserId({ userId }),
    ])

    const statusByStep: OnboardingStatusByStep = {
      profile: {
        isCompleted: Boolean(steps[0]),
        isOptional: false,
      },
      dietPreference: {
        isCompleted: Boolean(steps[1]),
        isOptional: false,
      },
      workoutPreference: {
        isCompleted: Boolean(steps[2]),
        isOptional: false,
      },
      bodyMeasurement: {
        isCompleted: Boolean(steps[3]),
        isOptional: true,
      },
    }

    const totalSteps = steps.length

    if (isOnboardingCompleted) {
      return {
        totalSteps,
        totalCompletedSteps: totalSteps,
        totalRemainingSteps: 0,
        isOnboardingCompleted,
        statusByStep,
      }
    }

    const totalCompletedSteps = steps.filter(step => step !== null).length
    const totalRemainingSteps = totalSteps - totalCompletedSteps

    if (totalCompletedSteps === totalSteps) {
      await this.userRepository.markOnboardingAsCompleted(userId)

      return {
        totalSteps,
        totalCompletedSteps,
        totalRemainingSteps,
        isOnboardingCompleted: true,
        statusByStep,
      }
    }

    return {
      totalSteps,
      totalCompletedSteps,
      totalRemainingSteps,
      isOnboardingCompleted,
      statusByStep,
    }
  }
}
