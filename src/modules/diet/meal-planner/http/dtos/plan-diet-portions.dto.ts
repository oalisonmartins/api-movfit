import { Type } from "class-transformer"
import { ArrayMaxSize, ArrayMinSize, IsArray, ValidateNested } from "class-validator"
import type { FoodCategory } from "src/modules/food/domain/enums/food-category.enum"
import type { FoodTag } from "src/modules/food/domain/enums/food-tag.enum"
import type { HouseholdUnit } from "src/modules/food/domain/enums/household-unit.enum"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { DietMeal } from "../../../http/dtos/diet-meal.dto"
import type { PlanDietPortionsInput } from "../../application/types/plan-diet-portions.type"
import type { FoodSuggestionReason } from "../../domain/enums/food-suggestion-reason.enum"
import type { MealFitStatus } from "../../domain/enums/meal-fit-status.enum"
import type { MealGuidance } from "../../domain/enums/meal-guidance.enum"
import type { MealIssue } from "../../domain/enums/meal-issue.enum"
import type { MealKind } from "../../domain/enums/meal-kind.enum"
import type { MealPlanHint } from "../../domain/enums/meal-plan-hint.enum"
import type { NutrientStatus } from "../../domain/enums/nutrient-status.enum"
import type { DietPortionPlanHttpOutput } from "../presenters/diet-portion-plan.presenter"

export class PlanDietPortionsRequestDto implements PlanDietPortionsInput {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => DietMeal)
  meals!: DietMeal[]
}

class PlannerNutrientsHttpDto {
  calories!: number
  proteinsInGrams!: number
  carbohydratesInGrams!: number
  fatsInGrams!: number
  fibersInGrams!: number
}

class MealFitHttpDto {
  status!: MealFitStatus
  deviation!: PlannerNutrientsHttpDto
}

class NutrientEvaluationHttpDto {
  target!: number
  total!: number
  remaining!: number
  status!: NutrientStatus
  progress!: number
}

class MacroEvaluationsHttpDto {
  proteinsInGrams!: NutrientEvaluationHttpDto
  carbohydratesInGrams!: NutrientEvaluationHttpDto
  fatsInGrams!: NutrientEvaluationHttpDto
}

class MealStatusHttpDto {
  isOnTarget!: boolean
  calories!: NutrientEvaluationHttpDto
  macros!: MacroEvaluationsHttpDto
  issue!: MealIssue | null
  guidance!: MealGuidance | null
}

class DayStatusHttpDto {
  calories!: NutrientEvaluationHttpDto
  macros!: MacroEvaluationsHttpDto
}

class HouseholdMeasureHttpDto {
  unit!: HouseholdUnit
  quantity!: number
  amountPerUnit!: number
}

class PlannedFoodSummaryHttpDto {
  id!: string
  name!: string
  category!: FoodCategory | null
  nutriScore!: string | null
}

class PlannedMealFoodHttpDto {
  food!: PlannedFoodSummaryHttpDto
  amount!: number
  isLocked!: boolean
  householdMeasure!: HouseholdMeasureHttpDto | null
  nutrients!: PlannerNutrientsHttpDto
  conflictingTags!: FoodTag[]
}

class FoodSuggestionHttpDto {
  food!: PlannedFoodSummaryHttpDto
  amount!: number
  householdMeasure!: HouseholdMeasureHttpDto | null
  reason!: FoodSuggestionReason
  resultingStatus!: MealFitStatus
  isFromHistory!: boolean
}

class PlannedMealHttpDto {
  name!: string
  scheduledTimeInSeconds!: number
  kind!: MealKind
  target!: PlannerNutrientsHttpDto
  totals!: PlannerNutrientsHttpDto
  fit!: MealFitHttpDto
  hints!: MealPlanHint[]
  status!: MealStatusHttpDto
  foods!: PlannedMealFoodHttpDto[]
  recipesNutrients!: PlannerNutrientsHttpDto
  suggestions!: FoodSuggestionHttpDto[]
}

export class PlanDietPortionsResponseDto implements DietPortionPlanHttpOutput {
  unitSystem!: UnitSystem
  dailyTarget!: PlannerNutrientsHttpDto
  totals!: PlannerNutrientsHttpDto
  fit!: MealFitHttpDto
  status!: DayStatusHttpDto
  meals!: PlannedMealHttpDto[]
  unrecognizedLabels!: string[]
}
