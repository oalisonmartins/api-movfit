export const MEAL_MACRO_KEYS = ["proteinsInGrams", "carbohydratesInGrams", "fatsInGrams"] as const

export type MealMacroKey = (typeof MEAL_MACRO_KEYS)[number]
