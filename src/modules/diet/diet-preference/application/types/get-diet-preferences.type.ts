import type { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import type { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"
import { DietType } from "../../domain/enums/diet-type.enum"

export interface GetDietPreferenceResponse {
  dietPreferences: {
    id: string
    goal: DietGoal
    generationType: GenerationType
    allergies: string[]
    restrictions: string[]
    dietType: DietType
    mealsPerDay: number
    createdAt: Date
    updatedAt: Date
  }
}
