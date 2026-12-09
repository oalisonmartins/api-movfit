import type { Food } from "src/modules/food/domain/entities/food.entity"

const ONE_HUNDRED_GRAMS = 100 as const

interface CalculateFoodPortionMacrosInput {
  food: Food
  amountInGrams: number
}

export const calculateFoodPortionMacros = ({ food, amountInGrams }: CalculateFoodPortionMacrosInput) => {
  const portionRatio = amountInGrams / ONE_HUNDRED_GRAMS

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
