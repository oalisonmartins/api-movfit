import type { DietPreference } from "../../domain/entities/diet-preference.entity"
import type { DietType } from "../../domain/enums/diet-type.enum"

interface DietPreferencePresenterInput {
  dietPreference: DietPreference
}

export interface DietPreferenceHttpOutput {
  id: string
  allergies: string[]
  dietType: DietType
  mealsPerDay: number
  restrictions: string[]
  createdAt: Date
  updatedAt: Date
}

export interface DietPreferenceHttpResponse {
  dietPreference: DietPreferenceHttpOutput
}

export class DietPreferencePresenter {
  static toHttp({ dietPreference }: DietPreferencePresenterInput): DietPreferenceHttpResponse {
    return {
      dietPreference: {
        id: dietPreference.id,
        allergies: dietPreference.allergies,
        dietType: dietPreference.dietType,
        mealsPerDay: dietPreference.mealsPerDay,
        restrictions: dietPreference.restrictions,
        createdAt: dietPreference.createdAt,
        updatedAt: dietPreference.updatedAt,
      },
    }
  }
}
