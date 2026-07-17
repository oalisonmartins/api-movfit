import type { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import type { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"
import { DietType } from "../../domain/enums/diet-type.enum"

export interface UpdateDietPreferenceRequest {
  goal?: DietGoal
  allergies?: string[]
  restrictions?: string[]
  dietType?: DietType
  mealsPerDay?: number
  generationType?: GenerationType
}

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
