import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { DietMealDraftInput } from "../../../application/types/create-diet.type"
import type { DietPortionPlan } from "./plan-diet.type"

export interface PlanDietPortionsInput {
  meals: DietMealDraftInput[]
}

export interface PlanDietPortionsOutput extends DietPortionPlan {
  unitSystem: UnitSystem
}
