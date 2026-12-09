export const NUTRIENT_STATUSES = ["ON_TARGET", "MISSING", "EXCEEDED"] as const

export type NutrientStatus = (typeof NUTRIENT_STATUSES)[number]
