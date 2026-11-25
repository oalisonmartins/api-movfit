export const FOOD_SOURCES = ["OPENFOODFACTS", "USDA", "TACO", "GENERIC"] as const
export type FoodSource = (typeof FOOD_SOURCES)[number]
