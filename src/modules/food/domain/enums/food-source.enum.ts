export const FOOD_SOURCES = ["OPENFOODFACTS", "USDA", "TACO"] as const
export type FoodSource = (typeof FOOD_SOURCES)[number]
