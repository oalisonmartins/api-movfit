import type { FoodNutrition } from "../../domain/repositories/types/generic-food.type"

const NUTRITION_DECIMALS = 1

const roundNutrient = (value: number) => Math.round(value * 10 ** NUTRITION_DECIMALS) / 10 ** NUTRITION_DECIMALS

const average = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

/** Média de um nutriente opcional só entre as variedades que o informam; `null` se nenhuma informa. */
const averageKnown = (values: ReadonlyArray<number | null>) => {
  const known = values.filter((value): value is number => value !== null)

  return known.length > 0 ? roundNutrient(average(known)) : null
}

/** Nutrientes por 100 g do alimento médio: média simples das variedades, com uma casa decimal. */
export const averageFoodNutrition = (foods: readonly FoodNutrition[]): FoodNutrition | null => {
  if (foods.length === 0) return null

  return {
    caloriesPer100g: roundNutrient(average(foods.map(food => food.caloriesPer100g))),
    proteinsPer100g: roundNutrient(average(foods.map(food => food.proteinsPer100g))),
    carbohydratesPer100g: roundNutrient(average(foods.map(food => food.carbohydratesPer100g))),
    fatsPer100g: roundNutrient(average(foods.map(food => food.fatsPer100g))),
    fibersPer100g: averageKnown(foods.map(food => food.fibersPer100g)),
    totalSugarsPer100g: averageKnown(foods.map(food => food.totalSugarsPer100g)),
    addedSugarsPer100g: averageKnown(foods.map(food => food.addedSugarsPer100g)),
  }
}
