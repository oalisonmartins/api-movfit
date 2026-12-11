import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { Meal } from "../../meal/domain/entities/meal.entity"

export interface GetDietMealsInput {
  dietId: string
}

export interface GetDietMealsOutput {
  meals: Meal[]
  unitSystem: UnitSystem
}
