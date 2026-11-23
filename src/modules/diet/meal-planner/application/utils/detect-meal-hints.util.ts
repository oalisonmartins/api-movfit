import type { MealPlanHint } from "../../domain/enums/meal-plan-hint.enum"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"
import type { MealFit } from "../types/meal-portion-plan.type"
import type { PlannerNutrients } from "../types/planner-nutrients.type"

interface DetectMealHintsInput {
  foods: readonly PlannerFood[]
  hasFixedItems: boolean
  target: PlannerNutrients
  fixedNutrients: PlannerNutrients
  fit: MealFit
}

const KCAL_PER_GRAM = { protein: 4, carbohydrate: 4, fat: 9 } as const

/** Fração das calorias do alimento que vem de cada macro; um alimento é "fonte" a partir destes limites. */
const PROTEIN_SOURCE_SHARE = 0.25
const CARBOHYDRATE_SOURCE_SHARE = 0.45
const FAT_SOURCE_SHARE = 0.45

/** Densidade mínima (g por 100 g) para ser fonte: alface tem proteína proporcionalmente alta, mas quase nenhuma. */
const MIN_PROTEIN_PER_100G = 6
const MIN_CARBOHYDRATES_PER_100G = 10
const MIN_FATS_PER_100G = 5

const FIXED_CALORIES_TOLERANCE = 1.1
const CALORIE_DEVIATION_FOR_HINT = 0.15

const calorieShare = (food: PlannerFood, gramsPer100g: number, kcalPerGram: number) =>
  food.caloriesPer100g > 0 ? (gramsPer100g * kcalPerGram) / food.caloriesPer100g : 0

const hasSource = (foods: readonly PlannerFood[], isSource: (food: PlannerFood) => boolean) => foods.some(isSource)

/** Explica por que a refeição não fechou a meta e o que falta nela (ex.: uma fonte de proteína). */
export const detectMealHints = ({
  foods,
  hasFixedItems,
  target,
  fixedNutrients,
  fit,
}: DetectMealHintsInput): MealPlanHint[] => {
  if (foods.length === 0 && !hasFixedItems) return ["EMPTY_MEAL"]

  const hints: MealPlanHint[] = []
  const { deviation } = fit

  if (fixedNutrients.calories > target.calories * FIXED_CALORIES_TOLERANCE) hints.push("FIXED_AMOUNTS_EXCEED_TARGET")

  if (
    deviation.proteinsInGrams < -0.15 &&
    !hasSource(
      foods,
      food =>
        food.proteinsPer100g >= MIN_PROTEIN_PER_100G &&
        calorieShare(food, food.proteinsPer100g, KCAL_PER_GRAM.protein) >= PROTEIN_SOURCE_SHARE,
    )
  ) {
    hints.push("MISSING_PROTEIN_SOURCE")
  }

  if (
    target.carbohydratesInGrams > 10 &&
    deviation.carbohydratesInGrams < -0.25 &&
    !hasSource(
      foods,
      food =>
        food.carbohydratesPer100g >= MIN_CARBOHYDRATES_PER_100G &&
        calorieShare(food, food.carbohydratesPer100g, KCAL_PER_GRAM.carbohydrate) >= CARBOHYDRATE_SOURCE_SHARE,
    )
  ) {
    hints.push("MISSING_CARBOHYDRATE_SOURCE")
  }

  if (
    target.fatsInGrams > 5 &&
    deviation.fatsInGrams < -0.35 &&
    !hasSource(
      foods,
      food =>
        food.fatsPer100g >= MIN_FATS_PER_100G &&
        calorieShare(food, food.fatsPer100g, KCAL_PER_GRAM.fat) >= FAT_SOURCE_SHARE,
    )
  ) {
    hints.push("MISSING_FAT_SOURCE")
  }

  if (deviation.calories > CALORIE_DEVIATION_FOR_HINT && !hints.includes("FIXED_AMOUNTS_EXCEED_TARGET")) {
    hints.push("TOO_MANY_CALORIES")
  }

  if (deviation.calories < -CALORIE_DEVIATION_FOR_HINT) hints.push("TOO_FEW_CALORIES")

  return hints
}
