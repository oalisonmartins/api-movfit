export const SEARCHED_DATA_TYPES = ["Foundation", "SR Legacy"] as const

export const DEFAULT_FOOD_SEARCH_URL = "https://api.nal.usda.gov/fdc/v1/foods/search"

export const REQUEST_TIMEOUT_IN_MS = 6000 as const

export const KILOCALORIE_UNIT = "KCAL" as const

export const ENERGY_NUTRIENT_IDS = [1008, 2048, 2047]

export const PROTEIN_NUTRIENT_ID = 1003 as const

export const FAT_NUTRIENT_ID = 1004 as const

export const CARBOHYDRATE_NUTRIENT_IDS = [1005, 1050]

export const FIBER_NUTRIENT_ID = 1079 as const

export const TOTAL_SUGARS_NUTRIENT_IDS = [2000, 1063]

export const CALORIES_PER_GRAM = {
  protein: 4,
  carbohydrate: 4,
  fat: 9,
} as const
