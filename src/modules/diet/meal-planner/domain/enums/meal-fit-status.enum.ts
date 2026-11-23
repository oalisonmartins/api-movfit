/** Quão perto a refeição (ou o dia) ficou da meta: dentro da meta, perto ou fora. */
export const MEAL_FIT_STATUSES = ["ON_TARGET", "CLOSE", "OFF_TARGET"] as const

export type MealFitStatus = (typeof MEAL_FIT_STATUSES)[number]
