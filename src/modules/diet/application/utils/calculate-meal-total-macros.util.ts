import { MealFood } from "../../meal/domain/entities/meal-food.entity"

type FoodMacros = Pick<
  MealFood,
  | "calories"
  | "proteinsInGrams"
  | "carbohydratesInGrams"
  | "fatsInGrams"
  | "fibersInGrams"
  | "addedSugarsInGrams"
  | "totalSugarsInGrams"
>

export const calculateMealTotalMacros = (mealFoods: FoodMacros[]) => {
  return mealFoods.reduce(
    (total, food) => ({
      totalCalories: total.totalCalories + food.calories,
      totalProteinsInGrams: total.totalProteinsInGrams + food.proteinsInGrams,
      totalCarbohydratesInGrams: total.totalCarbohydratesInGrams + food.carbohydratesInGrams,
      totalFatsInGrams: total.totalFatsInGrams + food.fatsInGrams,
      totalFibersInGrams: food.fibersInGrams ? total.totalFibersInGrams + food.fibersInGrams : total.totalFibersInGrams,
      totalAddedSugarsInGrams: food.addedSugarsInGrams
        ? total.totalAddedSugarsInGrams + food.addedSugarsInGrams
        : total.totalAddedSugarsInGrams,
      totalSugarsInGrams: food.totalSugarsInGrams
        ? total.totalSugarsInGrams + food.totalSugarsInGrams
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
