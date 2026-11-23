export const FOOD_PORTION_SOURCES = ["REFERENCE", "OPENFOODFACTS"] as const

export type FoodPortionSource = (typeof FOOD_PORTION_SOURCES)[number]
