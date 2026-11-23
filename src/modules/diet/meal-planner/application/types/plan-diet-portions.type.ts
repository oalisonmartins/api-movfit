import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { DietMealDraftInput } from "../../../application/types/create-diet.type"
import type { DietPortionPlan } from "./plan-diet.type"

export interface PlanDietPortionsInput {
  meals: DietMealDraftInput[]
}

/** Resultado do planejamento (não é entidade: é uma prévia calculada, não persistida). */
export interface PlanDietPortionsOutput extends DietPortionPlan {
  unitSystem: UnitSystem
}
