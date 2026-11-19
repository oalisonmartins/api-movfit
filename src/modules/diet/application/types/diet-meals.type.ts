import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { CreateDietMealInput } from "./create-diet.type"

export interface BuildDietMealsInput {
  userId: string
  language: string
  unitSystem: UnitSystem
  meals: CreateDietMealInput[]
}
