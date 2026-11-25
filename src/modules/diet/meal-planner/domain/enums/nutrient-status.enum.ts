/** Situação de um nutriente em relação à meta, já considerando a tolerância. */
export const NUTRIENT_STATUSES = ["ON_TARGET", "MISSING", "EXCEEDED"] as const

export type NutrientStatus = (typeof NUTRIENT_STATUSES)[number]
