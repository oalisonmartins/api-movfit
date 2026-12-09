import { DuplicatedMealNameError } from "../errors/duplicated-meal-name.error"

export const assertUniqueMealNames = (meals: readonly { name: string }[]): void => {
  const names = meals.map(meal => meal.name.trim().toLowerCase())

  if (new Set(names).size !== names.length) throw new DuplicatedMealNameError()
}
