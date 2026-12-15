import { FoodSearchCatalogItem } from "../../domain/contracts/types/food-search-catalog-item.type"
import {
  CALORIES_PER_GRAM,
  CARBOHYDRATE_NUTRIENT_IDS,
  ENERGY_NUTRIENT_IDS,
  FAT_NUTRIENT_ID,
  FIBER_NUTRIENT_ID,
  KILOCALORIE_UNIT,
  PROTEIN_NUTRIENT_ID,
  TOTAL_SUGARS_NUTRIENT_IDS,
} from "../constants/usda-food-data-central.constant"
import { findNutrientValue } from "./find-nutrient-value.helper"
import { isRecord } from "./is-record.helper"
import { isTypeofString } from "./is-typeof-string.helper"
import { readFoodNutrients } from "./read-food-nutrients.helper"
import { roundToOneDecimal } from "./round-to-one-decimal.helper"

export function mapUSDAFood(food: unknown): FoodSearchCatalogItem | null {
  if (!isRecord(food)) {
    return null
  }

  const { fdcId, description } = food

  if (typeof fdcId !== "number" || !isTypeofString(description) || description.trim().length === 0) {
    return null
  }

  const nutrients = readFoodNutrients(food)
  const proteinsPer100g = findNutrientValue(nutrients, [PROTEIN_NUTRIENT_ID])
  const fatsPer100g = findNutrientValue(nutrients, [FAT_NUTRIENT_ID])
  const carbohydratesPer100g = findNutrientValue(nutrients, CARBOHYDRATE_NUTRIENT_IDS)

  if (proteinsPer100g === null || fatsPer100g === null || carbohydratesPer100g === null) {
    return null
  }

  const caloriesPer100g =
    findNutrientValue(nutrients, ENERGY_NUTRIENT_IDS, KILOCALORIE_UNIT) ??
    roundToOneDecimal(
      proteinsPer100g * CALORIES_PER_GRAM.protein +
        carbohydratesPer100g * CALORIES_PER_GRAM.carbohydrate +
        fatsPer100g * CALORIES_PER_GRAM.fat,
    )

  return {
    externalId: String(fdcId),
    name: description.trim(),
    fibersPer100g: findNutrientValue(nutrients, [FIBER_NUTRIENT_ID]),
    totalSugarsPer100g: findNutrientValue(nutrients, TOTAL_SUGARS_NUTRIENT_IDS),
    caloriesPer100g,
    proteinsPer100g,
    carbohydratesPer100g,
    fatsPer100g,
  }
}
