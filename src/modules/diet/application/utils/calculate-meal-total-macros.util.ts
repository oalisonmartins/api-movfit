type MealFood = {
  foodId: string
  name: string
  caloriesPer100g: number
  proteinsPer100g: number
  carbohydratesPer100g: number
  fatsPer100g: number
  fibersPer100g: number | null
  addedSugarsPer100g: number | null
  totalSugarsPer100g: number | null
  amountInGrams: number
}

export const calculateMealTotalMacros = (mealFoods: MealFood[]) => {
  return mealFoods.reduce(
    (total, food) => ({
      totalCalories: total.totalCalories + (food.caloriesPer100g * food.amountInGrams) / 100,
      totalProteinsInGrams: total.totalProteinsInGrams + (food.proteinsPer100g * food.amountInGrams) / 100,
      totalCarbohydratesInGrams:
        total.totalCarbohydratesInGrams + (food.carbohydratesPer100g * food.amountInGrams) / 100,
      totalFatsInGrams: total.totalFatsInGrams + (food.fatsPer100g * food.amountInGrams) / 100,
      totalFibersInGrams: food.fibersPer100g
        ? total.totalFibersInGrams + (food.fibersPer100g * food.amountInGrams) / 100
        : total.totalFibersInGrams,
      totalAddedSugarsInGrams: food.addedSugarsPer100g
        ? total.totalAddedSugarsInGrams + (food.addedSugarsPer100g * food.amountInGrams) / 100
        : total.totalAddedSugarsInGrams,
      totalSugarsInGrams: food.totalSugarsPer100g
        ? total.totalSugarsInGrams + (food.totalSugarsPer100g * food.amountInGrams) / 100
        : total.totalSugarsInGrams,
    }),
    {
      totalCalories: 0,
      totalProteinsInGrams: 0,
      totalCarbohydratesInGrams: 0,
      totalFatsInGrams: 0,
      totalFibersInGrams: 0,
      totalAddedSugarsInGrams: 0,
      totalSugarsInGrams: 0,
    },
  )
}
