export const FOOD_HIDDEN_REASONS = ["RAW_INGREDIENT", "UNCOMMON", "NO_NUTRITION_DATA", "MERGED_VARIETY"] as const

export type FoodHiddenReason = (typeof FOOD_HIDDEN_REASONS)[number]
