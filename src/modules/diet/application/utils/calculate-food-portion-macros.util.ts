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
  const perGram = amountInGrams / ONE_HUNDRED_GRAMS

  return {
    calories: food.caloriesPer100g * perGram,
    proteinsInGrams: food.proteinsPer100g * perGram,
    carbohydratesInGrams: food.carbohydratesPer100g * perGram,
    fatsInGrams: food.fatsPer100g * perGram,
    fibersInGrams: food.fibersPer100g ? food.fibersPer100g * perGram : null,
    addedSugarsInGrams: food.addedSugarsPer100g ? food.addedSugarsPer100g * perGram : null,
    totalSugarsInGrams: food.totalSugarsPer100g ? food.totalSugarsPer100g * perGram : null,
  }
}
