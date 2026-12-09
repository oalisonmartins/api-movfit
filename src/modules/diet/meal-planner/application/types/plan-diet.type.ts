import type { DietMealDraftInput } from "src/modules/diet/application/types/create-diet.type"
import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import type { FoodTag } from "src/modules/food/domain/enums/food-tag.enum"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import type { MealKind } from "../../domain/enums/meal-kind.enum"
import type { MealPlanHint } from "../../domain/enums/meal-plan-hint.enum"
import type { FoodSuggestion } from "./food-suggestion.type"
import type { MealFit, PlannedMealFood } from "./meal-portion-plan.type"
import type { DayStatus, MealStatus } from "./meal-status.type"
import type { PlannerNutrients } from "./planner-nutrients.type"

export interface PlanDietMealFoodInput {
  foodId: string
  /** Quantidade definida pelo usuário (em gramas), mantida como está; `null` deixa o planejador calcular. */
  lockedGrams: number | null
  /** Quantidade calculada que a pessoa está vendo (em gramas), para estabilidade; `null` sem referência. */
  currentGrams: number | null
}

export interface PlanDietMealRecipeInput {
  recipeId?: string
  ingredientFoods?: Array<{ foodId: string; amountInGrams: number }>
}

export interface PlanDietMealInput {
  name: string
  scheduledTimeInSeconds: number
  foods: PlanDietMealFoodInput[]
  recipes: PlanDietMealRecipeInput[]
}

export interface PlanDietInput {
  userId: string
  profile: Profile
  dietPreference: DietPreference
  workoutPreference: WorkoutPreference
  meals: PlanDietMealInput[]
  includeSuggestions: boolean
}

export interface CompleteMealAmountsInput {
  userId: string
  profile: Profile
  dietPreference: DietPreference | null
  workoutPreference: WorkoutPreference | null
  meals: DietMealDraftInput[]
}

export interface PlannedDietMealFood extends PlannedMealFood {
  /** Marcadores do alimento que conflitam com a dieta, alergias ou restrições da pessoa. */
  conflictingTags: FoodTag[]
}

export interface PlannedDietMeal {
  name: string
  scheduledTimeInSeconds: number
  kind: MealKind
  target: PlannerNutrients
  foods: PlannedDietMealFood[]
  recipesNutrients: PlannerNutrients
  totals: PlannerNutrients
  fit: MealFit
  hints: MealPlanHint[]
  /** Situação pronta para exibir: na meta, o que falta ou passou e o que fazer. */
  status: MealStatus
  suggestions: FoodSuggestion[]
}

export interface DietPortionPlan {
  dailyTarget: PlannerNutrients
  totals: PlannerNutrients
  fit: MealFit
  /** Situação do dia: calorias e gramas de cada macro que faltam ou passaram. */
  status: DayStatus
  meals: PlannedDietMeal[]
  /** Alergias e restrições que o planejador não reconhece e portanto não aplicou; o app deve avisar a pessoa. */
  unrecognizedLabels: string[]
}
