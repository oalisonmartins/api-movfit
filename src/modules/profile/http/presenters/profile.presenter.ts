import { Profile } from "../../domain/entities/profile.entity"

export type ProfileHttpOutput = ReturnType<typeof ProfilePresenter.toHttp>

export class ProfilePresenter {
  static toHttp(profile: Profile) {
    return {
      id: profile.id,
      goal: profile.goal,
      activityLevel: profile.activityLevel,
      unitSystem: profile.unitSystem,
      biologicalSex: profile.biologicalSex,
      birthDate: profile.birthDate,
      heightInCm: profile.heightInCm,
      targetWeightInKg: profile.targetWeightInKg,
      currentWeightInKg: profile.currentWeightInKg,
      timezone: profile.timezone,
      language: profile.language,
      locale: profile.locale,
    }
  }
}
