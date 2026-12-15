export const productBarcode = "7891000100103"

export const productNutriments: Record<string, number | string> = {
  "energy-kcal_100g": 539,
  proteins_100g: "6.3",
  carbohydrates_100g: 57.5,
  fat_100g: 30.9,
  fiber_100g: 3.4,
  sugars_100g: 56.3,
}

interface ProductOverrides {
  product_name?: string | null
  product_name_pt?: string | null
  image_front_url?: string | null
  image_url?: string
  serving_quantity?: number | string
  serving_quantity_unit?: string
  nutriments?: Record<string, number | string>
}

export function makeProductBody(overrides: ProductOverrides = {}) {
  return {
    code: productBarcode,
    status: 1,
    product: {
      product_name: "Nutella",
      product_name_pt: "Creme de avelã Nutella",
      brands: "Ferrero, Nutella",
      image_front_url: "https://images.openfoodfacts.org/front.jpg",
      nutriscore_grade: "E",
      serving_quantity: "15",
      serving_quantity_unit: "g",
      nutriments: { ...productNutriments },
      ...overrides,
    },
  }
}
