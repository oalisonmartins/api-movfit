import { Profile } from "../../domain/entities/profile.entity"

export type ProfileHttpOutput = ReturnType<typeof ProfilePresenter.toHttp>

export class ProfilePresenter {
  static toHttp(profile: Profile) {
    return {
      id: profile.id,
      activityLevel: profile.activityLevel,
      unitSystem: profile.unitSystem,
      timezone: profile.timezone,
      biologicalSex: profile.biologicalSex,
      birthDate: profile.birthDate,
      heightInCm: profile.heightInCm,
      targetWeightInKg: profile.targetWeightInKg,
      currentWeightInKg: profile.currentWeightInKg,
      language: profile.language,
      locale: profile.locale,
    }
  }
}
