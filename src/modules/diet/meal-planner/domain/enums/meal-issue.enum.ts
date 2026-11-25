/** O principal problema de uma refeição fora da meta, para o app explicar em uma frase. */
export const MEAL_ISSUES = [
  "MISSING_PROTEIN_SOURCE",
  "MISSING_CARBOHYDRATE_SOURCE",
  "MISSING_FAT_SOURCE",
  "FIXED_AMOUNTS_EXCEED_TARGET",
  "MISSING_PROTEINS",
  "MISSING_CARBOHYDRATES",
  "MISSING_FATS",
  "EXCEEDED_PROTEINS",
  "EXCEEDED_CARBOHYDRATES",
  "EXCEEDED_FATS",
] as const

export type MealIssue = (typeof MEAL_ISSUES)[number]
