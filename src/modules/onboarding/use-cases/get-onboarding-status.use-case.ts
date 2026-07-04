import { Injectable } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DietPreferencesRepository } from 'src/modules/diet/preferences/domain/repositories/diet-preferences.repository'
import { ProfilesRepository } from 'src/modules/profiles/repositories/profiles.repository'
import { UsersRepository } from 'src/modules/users/repositories/users-repository'
import { WorkoutPreferencesRepository } from 'src/modules/workout/preference/repositories/workout-preference.repository'

@Injectable()
export class GetOnboardingStatusUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly usersRepository: UsersRepository,
    private readonly profilesRepository: ProfilesRepository,
    private readonly dietPreferencesRepository: DietPreferencesRepository,
    private readonly workoutPreferencesRepository: WorkoutPreferencesRepository,
  ) {}

  async execute() {
    const { id, hasCompletedOnboarding } = this.requestContext.getUser

    const steps = await Promise.all([
      this.profilesRepository.findOne(id),
      this.dietPreferencesRepository.findOne(id),
      this.workoutPreferencesRepository.findOne(id),
    ])

    const onboardingSteps = steps.length

    if (hasCompletedOnboarding) {
      return {
        onboardingSteps,
        completedSteps: onboardingSteps,
        remainingSteps: 0,
        hasCompletedOnboarding,
      }
    }

    let completedSteps = 0

    for (const step of steps) {
      if (step !== null) {
        completedSteps += 1
      }
    }

    const remainingSteps = onboardingSteps - completedSteps

    if (completedSteps === onboardingSteps && !hasCompletedOnboarding) {
      await this.usersRepository.update(id, {
        hasCompletedOnboarding: true,
      })
    }

    return {
      onboardingSteps,
      completedSteps,
      remainingSteps,
      hasCompletedOnboarding,
    }
  }
}
