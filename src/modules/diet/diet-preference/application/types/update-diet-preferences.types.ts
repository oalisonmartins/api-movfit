import type { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import type { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"
import { DietType } from "../../domain/enums/diet-type.enum"
import { CreateDietPreferencesRequest } from "./create-diet-preferences.type"

export interface UpdateDietPreferenceRequest extends Partial<CreateDietPreferencesRequest> {}

export interface UpdateDietPreferenceResponse {
  dietPreferences: {
    id: string
    goal: DietGoal
    allergies: string[]
    restrictions: string[]
    dietType: DietType
    mealsPerDay: number
    generationType: GenerationType
  }
}
