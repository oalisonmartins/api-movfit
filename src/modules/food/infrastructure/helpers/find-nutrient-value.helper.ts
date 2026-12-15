import { FoodNutrient } from "../types/food-nutrient.type"

export function findNutrientValue(nutrients: FoodNutrient[], nutrientIds: number[], unitName?: string): number | null {
  for (const nutrientId of nutrientIds) {
    const nutrient = nutrients.find(
      candidate => candidate.nutrientId === nutrientId && (!unitName || candidate.unitName === unitName),
    )

    if (nutrient) {
      return Math.max(nutrient.value, 0)
    }
  }

  return null
}
