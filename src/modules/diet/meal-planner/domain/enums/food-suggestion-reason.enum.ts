/** Por que um alimento foi sugerido para a refeição. */
export const FOOD_SUGGESTION_REASONS = [
  "CLOSES_PROTEIN_GAP",
  "CLOSES_CARBOHYDRATE_GAP",
  "CLOSES_FAT_GAP",
  "CLOSES_CALORIE_GAP",
  "ADDS_FIBER",
] as const

export type FoodSuggestionReason = (typeof FOOD_SUGGESTION_REASONS)[number]
