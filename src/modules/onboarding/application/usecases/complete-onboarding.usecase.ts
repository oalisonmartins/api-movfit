import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"

@Injectable()
export class CompleteOnboardingUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<void> {
    const userId = this.requestContext.getUserId()
    const user = await this.userRepository.findOneById(userId)

    if (!user) {
      throw new NotFoundException({
        message: "Usuário não encontrado.",
        code: "USER_NOT_FOUND",
      })
    }

    const hasUserAlreadyCompletedOnboarding = user.hasCompletedOnboarding

    if (hasUserAlreadyCompletedOnboarding) {
      return
    }

    const [profile, dietPreferences, workoutPreferences] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ])

    const hasUserFilledoutAllOnboardingSteps = profile && dietPreferences && workoutPreferences

    if (hasUserFilledoutAllOnboardingSteps) {
      throw new ForbiddenException({
        message: "Preencha todas as etapas do onboarding antes de finalizar.",
        code: "UNFILLED_OUT_ONBOARDING_STEPS",
      })
    }

    await this.userRepository.update(userId, {
      hasCompletedOnboarding: true,
    })
  }
}
