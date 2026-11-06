import { EmptyMealError } from "../errors/empty-meal.error"
import type { CreateDietMealInput } from "../types/create-diet.type"

export const assertMealIsNotEmpty = (meal: CreateDietMealInput): void => {
  if (!meal.foods.length && !meal.recipes?.length) {
    throw new EmptyMealError()
  }
}
