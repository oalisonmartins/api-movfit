import { DietWithMeals } from "../../domain/entities/diet.entity"
import { DietPresenter } from "./diet.presenter"

interface ActiveDietPresenterToHttpInput {
  diet: DietWithMeals
  language: string
}

export type ActiveDietHttpOutput = ReturnType<typeof ActiveDietPresenter.toHttp>

export class ActiveDietPresenter {
  static toHttp({ diet, language }: ActiveDietPresenterToHttpInput) {
    return {
      ...DietPresenter.toHttp({ diet }),
      meals: diet.meals.map(meal => ({
        id: meal.id,
        name: meal.name,
        scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
        foods: meal.foods.map(food => ({
          foodId: food.foodId,
          name: ActiveDietPresenter.resolveFoodName(food.foodName, language),
          amountInGrams: food.amountInGrams,
          calories: food.calories,
          proteinsInGrams: food.proteinsInGrams,
          carbohydratesInGrams: food.carbohydratesInGrams,
          fatsInGrams: food.fatsInGrams,
        })),
      })),
    }
  }

  private static resolveFoodName(name: Record<string, string | string[]>, language: string): string {
    const rawValue = name?.[language] ?? name?.pt ?? name?.en ?? Object.values(name ?? {})[0]
    const resolved = Array.isArray(rawValue) ? rawValue[0] : rawValue
    return resolved ?? ""
  }
}
