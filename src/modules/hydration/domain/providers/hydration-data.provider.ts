import { BadRequestException, Injectable } from "@nestjs/common"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"

@Injectable()
export class HydrationDataProvider {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
  ) {}

  async get(userId: string) {
    const [profile, workoutPreferences, dietPreferences] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
    ])

    if (!profile || !workoutPreferences || !dietPreferences) {
      throw new BadRequestException({
        message: "Complete sua conta para continuar",
        code: "INCOMPLETE_ACCOUNT",
      })
    }

    return {
      availableDaysPerWeek: workoutPreferences.availableDaysPerWeek,
      availableTimePerDayInSeconds: workoutPreferences.availableTimePerDayInSeconds,
      weightInKg: profile.currentWeightInKg,
      birthDate: profile.birthDate,
    }
  }
}
