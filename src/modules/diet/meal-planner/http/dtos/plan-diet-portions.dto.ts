import { Type } from "class-transformer"
import { ArrayMinSize, IsArray, ValidateNested } from "class-validator"
import type { FoodCategory } from "src/modules/food/domain/enums/food-category.enum"
import type { FoodTag } from "src/modules/food/domain/enums/food-tag.enum"
import type { HouseholdUnit } from "src/modules/food/domain/enums/household-unit.enum"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { DietMeal } from "../../../http/dtos/diet-meal.dto"
import type { PlanDietPortionsInput } from "../../application/types/plan-diet-portions.type"
import type { FoodSuggestionReason } from "../../domain/enums/food-suggestion-reason.enum"
import type { MealFitStatus } from "../../domain/enums/meal-fit-status.enum"
import type { MealKind } from "../../domain/enums/meal-kind.enum"
import type { MealPlanHint } from "../../domain/enums/meal-plan-hint.enum"
import type { DietPortionPlanHttpOutput } from "../presenters/diet-portion-plan.presenter"

export class PlanDietPortionsRequestDto implements PlanDietPortionsInput {
  /** Refeições do editor. Alimentos sem `amount` recebem a quantidade calculada; refeições vazias recebem sugestões. */
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DietMeal)
  meals: DietMeal[]
}

class PlannerNutrientsHttpDto {
  calories: number
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
  fibersInGrams: number
}

class MealFitHttpDto {
  status: MealFitStatus
  /** Desvio relativo em relação à meta (0,1 = 10% acima; −0,1 = 10% abaixo). */
  deviation: PlannerNutrientsHttpDto
}

class HouseholdMeasureHttpDto {
  unit: HouseholdUnit
  quantity: number
  /** Quanto vale uma medida, no sistema de unidades do perfil (g ou oz). */
  amountPerUnit: number
}

class PlannedFoodSummaryHttpDto {
  id: string
  name: string
  category: FoodCategory | null
  nutriScore: string | null
}

class PlannedMealFoodHttpDto {
  food: PlannedFoodSummaryHttpDto
  /** Quantidade no sistema de unidades do perfil (g ou oz). */
  amount: number
  isLocked: boolean
  householdMeasure: HouseholdMeasureHttpDto | null
  nutrients: PlannerNutrientsHttpDto
  /** Marcadores do alimento que conflitam com a dieta, alergias ou restrições da pessoa. */
  conflictingTags: FoodTag[]
}

class FoodSuggestionHttpDto {
  food: PlannedFoodSummaryHttpDto
  amount: number
  householdMeasure: HouseholdMeasureHttpDto | null
  reason: FoodSuggestionReason
  resultingStatus: MealFitStatus
  isFromHistory: boolean
}

class PlannedMealHttpDto {
  name: string
  scheduledTimeInSeconds: number
  kind: MealKind
  target: PlannerNutrientsHttpDto
  totals: PlannerNutrientsHttpDto
  fit: MealFitHttpDto
  hints: MealPlanHint[]
  foods: PlannedMealFoodHttpDto[]
  recipesNutrients: PlannerNutrientsHttpDto
  suggestions: FoodSuggestionHttpDto[]
}

export class PlanDietPortionsResponseDto implements DietPortionPlanHttpOutput {
  unitSystem: UnitSystem
  dailyTarget: PlannerNutrientsHttpDto
  totals: PlannerNutrientsHttpDto
  fit: MealFitHttpDto
  meals: PlannedMealHttpDto[]
}
