import type { FoodCategory } from "src/modules/food/domain/enums/food-category.enum"
import type { FoodTag } from "src/modules/food/domain/enums/food-tag.enum"
import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { FoodSuggestionReason } from "../../../domain/enums/food-suggestion-reason.enum"
import type { MealPlanHint } from "../../../domain/enums/meal-plan-hint.enum"
import type { PlannerFood, SuggestionCandidate } from "../../../domain/repositories/types/planner-food.type"
import type { FoodSuggestion, RankFoodSuggestionsInput } from "../../types/food-suggestion.type"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"
import { isCarbohydrateSource } from "../food-classification/is-carbohydrate-source.util"
import { isFatSource } from "../food-classification/is-fat-source.util"
import { isProteinSource } from "../food-classification/is-protein-source.util"
import { resolveFoodBaseName } from "../food-classification/resolve-food-base-name.util"
import { resolveSuggestibleCategories } from "../food-classification/resolve-suggestible-categories.util"
import { calculateNutrientScales } from "../nutrients/calculate-nutrient-scales.util"
import { getNutrientsPerGram } from "../nutrients/get-nutrients-per-gram.util"
import { toNutrientVector } from "../nutrients/to-nutrient-vector.util"
import { planMealPortions } from "../portions/plan-meal-portions.util"
import { resolvePortionBounds } from "../portions/resolve-portion-bounds.util"

const NEVER_SUGGESTED_TAGS: readonly FoodTag[] = ["RAW_INGREDIENT", "ULTRA_PROCESSED", "HIGH_SUGAR"]
const NEVER_SUGGESTED_CATEGORIES: ReadonlySet<FoodCategory> = new Set([
  "SWEETS",
  "BEVERAGES",
  "CONDIMENTS_AND_OTHERS",
  "PROCESSED_MEATS",
])

const SIMULATED_CANDIDATES = 30

const MIN_IMPROVEMENT = 0.05

const HISTORY_WEIGHT = 0.2
const GOAL_FIT_WEIGHT = 0.1
const QUALITY_WEIGHT = 0.1

const REASON_BY_NUTRIENT_INDEX: readonly FoodSuggestionReason[] = [
  "CLOSES_CALORIE_GAP",
  "CLOSES_PROTEIN_GAP",
  "CLOSES_CARBOHYDRATE_GAP",
  "CLOSES_FAT_GAP",
  "ADDS_FIBER",
]

interface RequiredSource {
  isSource: (food: PlannerFood) => boolean
  reason: FoodSuggestionReason
}

const REQUIRED_SOURCE_BY_HINT: Partial<Record<MealPlanHint, RequiredSource>> = {
  MISSING_PROTEIN_SOURCE: { isSource: isProteinSource, reason: "CLOSES_PROTEIN_GAP" },
  MISSING_CARBOHYDRATE_SOURCE: { isSource: isCarbohydrateSource, reason: "CLOSES_CARBOHYDRATE_GAP" },
  MISSING_FAT_SOURCE: { isSource: isFatSource, reason: "CLOSES_FAT_GAP" },
}

const resolveRequiredSource = (hints: readonly MealPlanHint[]): RequiredSource | null =>
  hints.map(hint => REQUIRED_SOURCE_BY_HINT[hint]).find(source => source !== undefined) ?? null

interface IsSuggestibleInput {
  candidate: SuggestionCandidate
  mealCategories: ReadonlySet<FoodCategory>
  excludedTags: ReadonlySet<FoodTag>
  mealFoodIds: ReadonlySet<string>
  mealFoodBaseNames: ReadonlySet<string>
  requiredSource: RequiredSource | null
}

const isSuggestible = ({
  candidate: { food, timesUsed },
  mealCategories,
  excludedTags,
  mealFoodIds,
  mealFoodBaseNames,
  requiredSource,
}: IsSuggestibleInput) => {
  if (mealFoodIds.has(food.id) || food.category === null || NEVER_SUGGESTED_CATEGORIES.has(food.category)) return false
  if (food.tags.some(tag => excludedTags.has(tag) || NEVER_SUGGESTED_TAGS.includes(tag))) return false
  if (food.tags.includes("OFFAL") && timesUsed === 0) return false
  if (mealFoodBaseNames.has(resolveFoodBaseName(food.name))) return false
  if (requiredSource && !requiredSource.isSource(food)) return false

  return mealCategories.has(food.category) || timesUsed > 0
}

const estimateImprovement = (
  food: PlannerFood,
  residual: readonly number[],
  scales: readonly number[],
  weights: readonly number[],
) => {
  const { typicalGrams } = resolvePortionBounds(food)
  const contribution = getNutrientsPerGram(food).map(perGram => perGram * typicalGrams)

  return residual.reduce((sum, value, index) => {
    const after = value - contribution[index] / scales[index]

    return sum + weights[index] * (value * value - after * after)
  }, 0)
}

const calculateGoalFit = (food: PlannerFood, goal: Goal) => {
  const caloriesPerGram = food.caloriesPer100g / 100
  const proteinShare = food.caloriesPer100g > 0 ? (food.proteinsPer100g * 4) / food.caloriesPer100g : 0
  const hasFiber = (food.fibersPer100g ?? 0) >= 3

  if (goal === "LOSE_FAT" || goal === "RECOMPOSITION") {
    return proteinShare + (hasFiber ? 0.5 : 0) - (caloriesPerGram > 3 ? 0.5 : 0)
  }

  if (goal === "GAIN_MUSCLE") return proteinShare + (caloriesPerGram >= 1.2 ? 0.3 : 0)

  return (hasFiber ? 0.5 : 0) + proteinShare / 2
}

const calculateQuality = (food: PlannerFood) => {
  const nutriScoreQuality =
    food.nutriScore === "a" || food.nutriScore === "b" ? 1 : food.nutriScore === "d" || food.nutriScore === "e" ? -1 : 0

  return nutriScoreQuality - (food.tags.includes("HIGH_SODIUM") ? 0.5 : 0) - (food.tags.includes("FRIED") ? 1 : 0)
}

const resolveReason = (
  before: PlannerNutrients,
  after: PlannerNutrients,
  target: PlannerNutrients,
  weights: readonly number[],
): FoodSuggestionReason => {
  const scales = calculateNutrientScales(target)
  const targetVector = toNutrientVector(target)
  const beforeVector = toNutrientVector(before)
  const afterVector = toNutrientVector(after)

  const gains = targetVector.map((targetValue, index) => {
    const beforeError = Math.abs(targetValue - beforeVector[index]) / scales[index]
    const afterError = Math.abs(targetValue - afterVector[index]) / scales[index]

    return weights[index] * (beforeError - afterError)
  })

  const macroGains = gains.slice(1)
  const bestMacroIndex = macroGains.indexOf(Math.max(...macroGains)) + 1

  return macroGains[bestMacroIndex - 1] > 0 ? REASON_BY_NUTRIENT_INDEX[bestMacroIndex] : REASON_BY_NUTRIENT_INDEX[0]
}

export const rankFoodSuggestions = ({
  meal,
  currentPlan,
  mealKind,
  goal,
  excludedTags,
  candidates,
  limit,
}: RankFoodSuggestionsInput): FoodSuggestion[] => {
  if (currentPlan.fit.status === "ON_TARGET" || limit <= 0) return []

  const mealCategories = new Set(resolveSuggestibleCategories(mealKind))
  const excludedTagSet = new Set(excludedTags)
  const mealFoodIds = new Set(meal.foods.map(({ food }) => food.id))
  const mealFoodBaseNames = new Set(meal.foods.map(({ food }) => resolveFoodBaseName(food.name)))
  const requiredSource = resolveRequiredSource(currentPlan.hints)
  const scales = calculateNutrientScales(meal.target)
  const residual = toNutrientVector(meal.target).map(
    (targetValue, index) => (targetValue - toNutrientVector(currentPlan.totals)[index]) / scales[index],
  )
  const maxTimesUsed = Math.max(1, ...candidates.map(candidate => candidate.timesUsed))

  const shortlist = candidates
    .filter(candidate =>
      isSuggestible({
        candidate,
        mealCategories,
        excludedTags: excludedTagSet,
        mealFoodIds,
        mealFoodBaseNames,
        requiredSource,
      }),
    )
    .map(candidate => ({ candidate, estimate: estimateImprovement(candidate.food, residual, scales, meal.weights) }))
    .filter(({ estimate }) => estimate > 0)
    .sort((first, second) => second.estimate - first.estimate)
    .slice(0, SIMULATED_CANDIDATES)

  const scored = shortlist.flatMap(({ candidate }) => {
    const plan = planMealPortions({ ...meal, foods: [...meal.foods, { food: candidate.food, lockedGrams: null }] })
    const improvement = (currentPlan.error - plan.error) / Math.max(currentPlan.error, Number.EPSILON)

    if (improvement < MIN_IMPROVEMENT) return []

    const suggestedFood = plan.foods[plan.foods.length - 1]
    const score =
      improvement +
      HISTORY_WEIGHT * (Math.log1p(candidate.timesUsed) / Math.log1p(maxTimesUsed)) +
      GOAL_FIT_WEIGHT * calculateGoalFit(candidate.food, goal) +
      QUALITY_WEIGHT * calculateQuality(candidate.food)

    return [
      {
        score,
        suggestion: {
          food: candidate.food,
          grams: suggestedFood.grams,
          householdMeasure: suggestedFood.householdMeasure,
          reason: requiredSource?.reason ?? resolveReason(currentPlan.totals, plan.totals, meal.target, meal.weights),
          resultingStatus: plan.fit.status,
          isFromHistory: candidate.timesUsed > 0,
        } satisfies FoodSuggestion,
      },
    ]
  })

  const usedCategories = new Set<FoodCategory | null>()

  return scored
    .sort((first, second) => second.score - first.score)
    .filter(({ suggestion }) => {
      if (usedCategories.has(suggestion.food.category)) return false

      usedCategories.add(suggestion.food.category)

      return true
    })
    .slice(0, limit)
    .map(({ suggestion }) => suggestion)
}
