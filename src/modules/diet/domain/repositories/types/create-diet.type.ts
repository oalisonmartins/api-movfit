import { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { DietMealInput } from "./diet-meal.type"
import { DietTotalMacrosInput } from "./diet-total-macros.type"

export interface CreateDietInput extends DietTotalMacrosInput {
  userId: string
  name?: string
  macroTargetId: string
  goal: Goal
  meals: DietMealInput[]
}
