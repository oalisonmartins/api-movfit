import { BadRequestException, Injectable } from '@nestjs/common'
import { DietPreferencesRepository } from 'src/modules/diet/preferences/domain/repositories/diet-preferences.repository'
import { ProfilesRepository } from 'src/modules/profiles/repositories/profiles.repository'
import { WorkoutPreferencesRepository } from 'src/modules/workout/preference/repositories/workout-preference.repository'

@Injectable()
export class HydrationDataProvider {
  constructor(
    private readonly profileRepository: ProfilesRepository,
    private readonly workoutPreferencesRepository: WorkoutPreferencesRepository,
    private readonly dietPreferencesRepository: DietPreferencesRepository,
  ) {}

  async get(userId: string) {
    const [profile, workoutPreferences, dietPreferences] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.workoutPreferencesRepository.findOne(userId),
      this.dietPreferencesRepository.findOne(userId),
    ])

    if (!profile || !workoutPreferences || !dietPreferences) {
      throw new BadRequestException({
        message: 'Complete sua conta para continuar',
        code: 'INCOMPLETE_ACCOUNT',
      })
    }

    return {
      availableDaysPerWeek: workoutPreferences.availableDaysPerWeek,
      availableTimePerDayInSeconds: workoutPreferences.availableTimePerDayInSeconds,
      weightInKg: profile.weightInKg,
      birthDate: profile.birthDate,
    }
  }
}
