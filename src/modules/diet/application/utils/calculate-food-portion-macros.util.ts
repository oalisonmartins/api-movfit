import type { Food } from "src/modules/food/domain/entities/food.entity"

const ONE_HUNDRED_GRAMS = 100 as const

interface CalculateFoodPortionMacrosInput {
  food: Food
  amountInGrams: number
}

/**
 * Converte os macros por 100g de um alimento para a quantidade consumida.
 */
export const calculateFoodPortionMacros = ({ food, amountInGrams }: CalculateFoodPortionMacrosInput) => {
  const portionRatio = amountInGrams / ONE_HUNDRED_GRAMS

  // Comparação explícita com `null`: um alimento com 0g de fibra/açúcar informado deve gerar 0, não `null`.
  return {
    calories: food.caloriesPer100g * portionRatio,
    proteinsInGrams: food.proteinsPer100g * portionRatio,
    carbohydratesInGrams: food.carbohydratesPer100g * portionRatio,
    fatsInGrams: food.fatsPer100g * portionRatio,
    fibersInGrams: food.fibersPer100g !== null ? food.fibersPer100g * portionRatio : null,
    addedSugarsInGrams: food.addedSugarsPer100g !== null ? food.addedSugarsPer100g * portionRatio : null,
    totalSugarsInGrams: food.totalSugarsPer100g !== null ? food.totalSugarsPer100g * portionRatio : null,
  }
}
