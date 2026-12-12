import type { PlannerFood } from "../../../domain/repositories/types/planner-food.type"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"
import { isCarbohydrateSource } from "../food-classification/is-carbohydrate-source.util"
import { isProteinSource } from "../food-classification/is-protein-source.util"

interface ResolveSolverWeightsInput {
  foods: readonly PlannerFood[]
  target: PlannerNutrients
  fixedNutrients: PlannerNutrients
  weights: readonly number[]
}

const CALORIES_INDEX = 0
const PROTEINS_INDEX = 1
const CARBOHYDRATES_INDEX = 2

const MIN_PROTEIN_TARGET_IN_GRAMS = 10
const MIN_CARBOHYDRATE_TARGET_IN_GRAMS = 10

const FIXED_SHARE_AS_SOURCE = 0.5

interface LacksSourceInput {
  foods: readonly PlannerFood[]
  isSource: (food: PlannerFood) => boolean
  target: number
  fixed: number
  minTarget: number
}

const lacksSource = ({ foods, isSource, target, fixed, minTarget }: LacksSourceInput) =>
  target >= minTarget && fixed < target * FIXED_SHARE_AS_SOURCE && !foods.some(isSource)

export const resolveSolverWeights = ({
  foods,
  target,
  fixedNutrients,
  weights,
}: ResolveSolverWeightsInput): readonly number[] => {
  const lacksProteinSource = lacksSource({
    foods,
    isSource: isProteinSource,
    target: target.proteinsInGrams,
    fixed: fixedNutrients.proteinsInGrams,
    minTarget: MIN_PROTEIN_TARGET_IN_GRAMS,
  })
  const lacksCarbohydrateSource = lacksSource({
    foods,
    isSource: isCarbohydrateSource,
    target: target.carbohydratesInGrams,
    fixed: fixedNutrients.carbohydratesInGrams,
    minTarget: MIN_CARBOHYDRATE_TARGET_IN_GRAMS,
  })

  if (!lacksProteinSource && !lacksCarbohydrateSource) return weights

  const caloriesWeight = weights[CALORIES_INDEX]

  return weights.map((weight, index) => {
    if (index === CALORIES_INDEX) return 0
    if (index === PROTEINS_INDEX) return lacksProteinSource ? 0 : weight + caloriesWeight
    if (index === CARBOHYDRATES_INDEX) return lacksCarbohydrateSource ? 0 : weight + caloriesWeight

    return weight
  })
}
