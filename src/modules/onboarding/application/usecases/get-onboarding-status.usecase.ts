import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DietPreferenceRepository } from "src/modules/diet/preferences/domain/repositories/diet-preferences.repository";
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository";
import { UserRepository } from "src/modules/users/repositories/user.repository";
import { WorkoutPreferenceRepository } from "src/modules/workout/preference/repositories/workout-preference.repository";

@Injectable()
export class GetOnboardingStatusUsecase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly userRepository: UserRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository
  ) {}

  async execute(hasCompletedOnboarding: boolean) {
    const userId = this.requestContext.getUserId();

    const steps = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ]);

    const onboardingSteps = steps.length;

    if (hasCompletedOnboarding) {
      return {
        onboardingSteps,
        completedSteps: onboardingSteps,
        remainingSteps: 0,
        hasCompletedOnboarding,
      };
    }

    let completedSteps = 0;

    steps.forEach((step) => step !== null && completedSteps++);

    const remainingSteps = onboardingSteps - completedSteps;

    if (completedSteps === onboardingSteps) {
      await this.userRepository.update(userId, { hasCompletedOnboarding: true });

      return {
        onboardingSteps,
        completedSteps,
        remainingSteps,
        hasCompletedOnboarding: true,
      };
    }

    return {
      onboardingSteps,
      completedSteps,
      remainingSteps,
      hasCompletedOnboarding,
    };
  }
}
