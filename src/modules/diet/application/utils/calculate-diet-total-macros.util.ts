type DietMeal = {
  name: string
  scheduledTimeInSeconds: number
  foods: {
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
  }[]
  macros: {
    totalCalories: number
    totalProteinsInGrams: number
    totalCarbohydratesInGrams: number
    totalFatsInGrams: number
    totalFibersInGrams: number
    totalAddedSugarsInGrams: number
    totalSugarsInGrams: number
  }
}

export const calculateDietTotalMacros = (dietMeals: DietMeal[]) => {
  return dietMeals.reduce(
    (total, meal) => ({
      totalCalories: total.totalCalories + meal.macros.totalCalories,
      totalCarbohydratesInGrams: total.totalCarbohydratesInGrams + meal.macros.totalCarbohydratesInGrams,
      totalProteinsInGrams: total.totalProteinsInGrams + meal.macros.totalProteinsInGrams,
      totalFatsInGrams: total.totalFatsInGrams + meal.macros.totalFatsInGrams,
      totalFibersInGrams: total.totalFibersInGrams + meal.macros.totalFibersInGrams,
      totalAddedSugarsInGrams: total.totalAddedSugarsInGrams + meal.macros.totalAddedSugarsInGrams,
      totalSugarsInGrams: total.totalSugarsInGrams + meal.macros.totalSugarsInGrams,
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
