import { FoodNutrient } from "../types/food-nutrient.type"
import { UnknownRecord } from "../types/unknown-record.type"
import { isRecord } from "./is-record.helper"

export function readFoodNutrients(food: UnknownRecord): FoodNutrient[] {
  const nutrients = food.foodNutrients

  if (!Array.isArray(nutrients)) {
    return []
  }

  return nutrients.flatMap(nutrient => {
    if (!isRecord(nutrient)) {
      return []
    }

    const { nutrientId, unitName, value } = nutrient

    if (typeof nutrientId !== "number" || typeof value !== "number" || !Number.isFinite(value)) {
      return []
    }

    return [{ nutrientId, unitName: typeof unitName === "string" ? unitName.toUpperCase() : "", value }]
  })
}
