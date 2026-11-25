import type { FoodTag } from "src/modules/food/domain/enums/food-tag.enum"
import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { FoodSuggestionReason } from "../../domain/enums/food-suggestion-reason.enum"
import type { MealFitStatus } from "../../domain/enums/meal-fit-status.enum"
import type { MealKind } from "../../domain/enums/meal-kind.enum"
import type { PlannerFood, SuggestionCandidate } from "../../domain/repositories/types/planner-food.type"
import type { HouseholdMeasure } from "../utils/list-household-portion-options.util"
import type { PlanMealPortionsInput, PlannedMealPortions } from "./meal-portion-plan.type"

export interface RankFoodSuggestionsInput {
  meal: PlanMealPortionsInput
  currentPlan: PlannedMealPortions
  mealKind: MealKind
  goal: Goal
  excludedTags: readonly FoodTag[]
  candidates: readonly SuggestionCandidate[]
  limit: number
}

export interface FoodSuggestion {
  food: PlannerFood
  grams: number
  householdMeasure: HouseholdMeasure | null
  reason: FoodSuggestionReason
  /** Como a refeição fica se o alimento for adicionado na quantidade sugerida. */
  resultingStatus: MealFitStatus
  isFromHistory: boolean
}
