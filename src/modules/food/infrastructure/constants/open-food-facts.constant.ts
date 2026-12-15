export const REQUEST_TIMEOUT_IN_MS = 8000 as const

export const KILOJOULES_PER_KILOCALORIE = 4.184 as const

export const LOCALIZED_NAME_LANGUAGES = ["pt", "en", "es"] as const

export const VALID_NUTRI_SCORES = ["a", "b", "c", "d", "e"]

export const SERVING_UNITS_IN_GRAMS = ["g", "ml"]

export const MAX_SERVING_SIZE_IN_GRAMS = 1000 as const

export const REQUESTED_FIELDS = [
  "code",
  "product_name",
  "brands",
  "image_front_url",
  "image_url",
  "nutriscore_grade",
  "nutriments",
  "serving_quantity",
  "serving_quantity_unit",
  ...LOCALIZED_NAME_LANGUAGES.map(language => `product_name_${language}`),
] as const
