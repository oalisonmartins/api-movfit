import type { FoodCategory } from "src/modules/food/domain/enums/food-category.enum"
import type { HouseholdUnit } from "src/modules/food/domain/enums/household-unit.enum"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"
import type { PlannerNutrients } from "../types/planner-nutrients.type"

interface MakePlannerFoodInput {
  id: string
  category: FoodCategory | null
  per100g: [calories: number, proteins: number, carbohydrates: number, fats: number, fibers: number]
  portions?: Array<{ unit: HouseholdUnit; gramsPerUnit: number }>
  overrides?: Partial<PlannerFood>
}

/** Alimentos de teste com os macros da TACO, para os specs do planejador. */
export const makePlannerFood = ({
  id,
  category,
  per100g,
  portions = [],
  overrides = {},
}: MakePlannerFoodInput): PlannerFood => ({
  id,
  name: id,
  source: "TACO",
  category,
  tags: [],
  nutriScore: null,
  caloriesPer100g: per100g[0],
  proteinsPer100g: per100g[1],
  carbohydratesPer100g: per100g[2],
  fatsPer100g: per100g[3],
  fibersPer100g: per100g[4],
  portions: portions.map((portion, index) => ({ ...portion, isDefault: index === 0, source: "REFERENCE" })),
  ...overrides,
})

export const RICE = makePlannerFood({
  id: "rice",
  category: "CEREALS_AND_GRAINS",
  per100g: [128, 2.5, 28.1, 0.2, 1.6],
  portions: [
    { unit: "TABLESPOON", gramsPerUnit: 25 },
    { unit: "SERVING_SPOON", gramsPerUnit: 45 },
  ],
})

export const BEANS = makePlannerFood({
  id: "beans",
  category: "LEGUMES",
  per100g: [76, 4.8, 13.6, 0.5, 8.5],
  portions: [
    { unit: "LADLE", gramsPerUnit: 86 },
    { unit: "TABLESPOON", gramsPerUnit: 17 },
  ],
})

export const CHICKEN_BREAST = makePlannerFood({
  id: "chicken-breast",
  category: "MEATS",
  per100g: [159, 32, 0, 2.5, 0],
  portions: [{ unit: "FILLET", gramsPerUnit: 100 }],
  overrides: { tags: ["ANIMAL_ORIGIN", "CONTAINS_MEAT"] },
})

export const OLIVE_OIL = makePlannerFood({
  id: "olive-oil",
  category: "FATS_AND_OILS",
  per100g: [884, 0, 0, 100, 0],
  portions: [
    { unit: "TABLESPOON", gramsPerUnit: 13 },
    { unit: "TEASPOON", gramsPerUnit: 4 },
  ],
})

export const LETTUCE = makePlannerFood({ id: "lettuce", category: "VEGETABLES", per100g: [11, 1.3, 1.7, 0.2, 1.8] })

export const EGG = makePlannerFood({
  id: "egg",
  category: "EGGS",
  per100g: [146, 13.3, 0.6, 9.5, 0],
  portions: [{ unit: "UNIT", gramsPerUnit: 50 }],
  overrides: { tags: ["ANIMAL_ORIGIN", "CONTAINS_EGG"] },
})

export const LUNCH_TARGET: PlannerNutrients = {
  calories: 790,
  proteinsInGrams: 52,
  carbohydratesInGrams: 99,
  fatsInGrams: 17.5,
  fibersInGrams: 12.5,
}
