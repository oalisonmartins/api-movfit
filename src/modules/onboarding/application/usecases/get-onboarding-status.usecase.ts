import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DietPreferenceRepository } from "src/modules/diet/preference/domain/repositories/diet-preference.repository";
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository";
import { UserRepository } from "src/modules/user/domain/repositories/user.repository";
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository";

import { OnboardingService } from "../services/onboarding.service";

@Injectable()
export class GetOnboardingStatusUsecase {
  constructor(
    private readonly onboardingService: OnboardingService,
    private readonly requestContext: RequestContextService,
    private readonly userRepository: UserRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository
  ) {}

  async execute() {
    const userId = this.requestContext.getUserId();
    const hasCompletedOnboarding = await this.onboardingService.hasCompleted(userId);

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
