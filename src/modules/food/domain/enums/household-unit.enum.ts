export const HOUSEHOLD_UNITS = [
  "UNIT",
  "SLICE",
  "FILLET",
  "TABLESPOON",
  "TEASPOON",
  "SERVING_SPOON",
  "LADLE",
  "CUP",
  "GLASS",
  "SERVING",
] as const

export type HouseholdUnit = (typeof HOUSEHOLD_UNITS)[number]
