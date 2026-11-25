/** O que a pessoa pode fazer para a refeição fechar a meta (título da orientação no editor de dieta). */
export const MEAL_GUIDANCES = [
  "FIXED_AMOUNTS_EXCEED_TARGET",
  "EXCEEDED_TARGET",
  "MISSING_PROTEIN_SOURCE",
  "MISSING_CARBOHYDRATE_SOURCE",
  "MISSING_FAT_SOURCE",
  "MISSING_FOODS",
] as const

export type MealGuidance = (typeof MEAL_GUIDANCES)[number]
