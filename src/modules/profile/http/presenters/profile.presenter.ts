import { fromCentimeters } from "src/shared/utils/from-centimeters.util"
import { fromKilograms } from "src/shared/utils/from-kilograms.util"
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
      height: Math.round(fromCentimeters(profile.heightInCm, profile.unitSystem)),
      targetWeight:
        profile.targetWeightInKg === null ? null : fromKilograms(profile.targetWeightInKg, profile.unitSystem),
      currentWeight: fromKilograms(profile.currentWeightInKg, profile.unitSystem),
      timezone: profile.timezone,
      language: profile.language,
      locale: profile.locale,
      bodyFatPercentage: profile.bodyFatPercentage,
      sweatLevel: profile.sweatLevel,
      weightChangePace: profile.weightChangePace,
      targetDate: profile.targetDate,
      locationUpdatedAt: profile.locationUpdatedAt,
    }
  }
}
