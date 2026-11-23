export const MEAL_KINDS = ["BREAKFAST", "MORNING_SNACK", "LUNCH", "AFTERNOON_SNACK", "DINNER", "SUPPER"] as const

export type MealKind = (typeof MEAL_KINDS)[number]
