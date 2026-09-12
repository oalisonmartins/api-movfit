import { Injectable } from "@nestjs/common"
import { IncompleteOnboardingError } from "src/application/errors/incomplete-onboarding.error"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { BodyMeasurementLogRepository } from "src/modules/body-measurement/domain/repositories/body-measurement-log.repository"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"

@Injectable()
export class CompleteOnboardingUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly bodyMeasurementLogRepository: BodyMeasurementLogRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<void> {
    const userId = this.requestContext.getUserId()
    const user = await this.userRepository.findOneById(userId)

    if (!user) {
      throw new UserNotFoundError()
    }

    if (user.hasCompletedOnboarding) {
      return
    }

    const [profile, dietPreferences, workoutPreferences, bodyMeasurementLog] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
      this.bodyMeasurementLogRepository.findLatestByUserId({ userId }),
    ])

    const hasUserCompletedAllOnboardingSteps = profile && dietPreferences && workoutPreferences && bodyMeasurementLog

    if (!hasUserCompletedAllOnboardingSteps) {
      throw new IncompleteOnboardingError()
    }

    await this.userRepository.update(userId, {
      hasCompletedOnboarding: true,
    })
  }
}
