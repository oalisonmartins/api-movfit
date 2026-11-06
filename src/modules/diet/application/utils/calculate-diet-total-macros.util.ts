interface MealTotalMacros {
  totalCalories: number
  totalProteinsInGrams: number
  totalCarbohydratesInGrams: number
  totalFatsInGrams: number
  totalFibersInGrams: number
  totalAddedSugarsInGrams: number
  totalSugarsInGrams: number
}

export const calculateDietTotalMacros = (mealsTotalMacros: MealTotalMacros[]) => {
  return mealsTotalMacros.reduce(
    (total, meal) => ({
      totalCalories: total.totalCalories + meal.totalCalories,
      totalCarbohydratesInGrams: total.totalCarbohydratesInGrams + meal.totalCarbohydratesInGrams,
      totalProteinsInGrams: total.totalProteinsInGrams + meal.totalProteinsInGrams,
      totalFatsInGrams: total.totalFatsInGrams + meal.totalFatsInGrams,
      totalFibersInGrams: total.totalFibersInGrams + meal.totalFibersInGrams,
      totalAddedSugarsInGrams: total.totalAddedSugarsInGrams + meal.totalAddedSugarsInGrams,
      totalSugarsInGrams: total.totalSugarsInGrams + meal.totalSugarsInGrams,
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
