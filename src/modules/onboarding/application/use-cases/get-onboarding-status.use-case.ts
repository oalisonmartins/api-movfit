import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"

import { OnboardingService } from "../services/onboarding.service"
import { OnboardingStatusResponse } from "../types/onboarding-status.type"

@Injectable()
export class GetOnboardingStatusUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly onboardingService: OnboardingService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<OnboardingStatusResponse> {
    const userId = this.requestContext.getUserId()
    const isOnboardingCompleted = await this.onboardingService.hasCompleted(userId)

    const steps = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ])

    const totalSteps = steps.length

    if (isOnboardingCompleted) {
      return {
        totalSteps,
        totalCompletedSteps: totalSteps,
        totalRemainingSteps: 0,
        isOnboardingCompleted,
        statusByStep: {
          profile: {
            isCompleted: Boolean(steps[0]),
          },
          dietPreference: {
            isCompleted: Boolean(steps[1]),
          },
          workoutPreference: {
            isCompleted: Boolean(steps[2]),
          },
        },
      }
    }

    const totalCompletedSteps = steps.filter(step => step !== null).length
    const totalRemainingSteps = totalSteps - totalCompletedSteps

    if (totalCompletedSteps === totalSteps && !isOnboardingCompleted) {
      await this.userRepository.update(userId, {
        hasCompletedOnboarding: true,
      })

      return {
        totalSteps,
        totalCompletedSteps,
        totalRemainingSteps,
        isOnboardingCompleted: true,
        statusByStep: {
          profile: {
            isCompleted: Boolean(steps[0]),
          },
          dietPreference: {
            isCompleted: Boolean(steps[1]),
          },
          workoutPreference: {
            isCompleted: Boolean(steps[2]),
          },
        },
      }
    }

    return {
      totalSteps,
      totalCompletedSteps,
      totalRemainingSteps,
      isOnboardingCompleted,
      statusByStep: {
        profile: {
          isCompleted: Boolean(steps[0]),
        },
        dietPreference: {
          isCompleted: Boolean(steps[1]),
        },
        workoutPreference: {
          isCompleted: Boolean(steps[2]),
        },
      },
    }
  }
}
