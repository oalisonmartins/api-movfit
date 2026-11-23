import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"

export interface MacroTargetSubject {
  profile: Profile
  workoutPreference: WorkoutPreference
  dietPreference: DietPreference | null
}

/** Carrega o perfil e as preferências que a meta exige; sem perfil ou treino, a conta está incompleta. */
@Injectable()
export class MacroTargetSubjectService {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
  ) {}

  async find(userId: string): Promise<MacroTargetSubject | null> {
    const [profile, workoutPreference, dietPreference] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
    ])

    if (!profile || !workoutPreference) return null

    return { profile, workoutPreference, dietPreference }
  }

  async findOrFail(userId: string): Promise<MacroTargetSubject> {
    const subject = await this.find(userId)

    if (subject === null) {
      throw new IncompleteAccountError()
    }

    return subject
  }
}
