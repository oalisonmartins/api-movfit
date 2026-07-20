import { DietPreference } from "../../domain/entities/diet-preference.entity"

export type DietPreferenceHttpResponse = ReturnType<typeof DietPreferencePresenter.toHttp>

export class DietPreferencePresenter {
  static toHttp(dietPreference: DietPreference) {
    return {
      id: dietPreference.id,
      goal: dietPreference.goal,
      allergies: dietPreference.allergies,
      dietType: dietPreference.dietType,
      mealsPerDay: dietPreference.mealsPerDay,
      restrictions: dietPreference.restrictions,
      generationType: dietPreference.generationType,
    }
  }
}
