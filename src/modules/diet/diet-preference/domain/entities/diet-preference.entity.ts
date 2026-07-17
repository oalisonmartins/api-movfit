import type { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import type { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"
import { DietType } from "../enums/diet-type.enum"

export class DietPreference {
  id: string
  userId: string
  goal: DietGoal
  generationType: GenerationType
  dietType: DietType
  allergies: string[]
  restrictions: string[]
  mealsPerDay: number
  createdAt: Date
  updatedAt: Date
}
