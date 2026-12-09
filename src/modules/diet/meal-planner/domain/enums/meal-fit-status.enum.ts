export const MEAL_FIT_STATUSES = ["ON_TARGET", "CLOSE", "OFF_TARGET"] as const

export type MealFitStatus = (typeof MEAL_FIT_STATUSES)[number]
