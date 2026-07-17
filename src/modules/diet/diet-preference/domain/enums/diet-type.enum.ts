export const DIET_TYPES = [
  "STANDARD",
  "VEGETARIAN",
  "VEGAN",
  "PESCATARIAN",
  "KETO",
  "LOW_CARB",
  "MEDITERRANEAN",
] as const

export type DietType = (typeof DIET_TYPES)[number]
