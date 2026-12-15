export interface UsdaFoodFixture {
  fdcId: number
  description: string
  foodNutrients: {
    nutrientId: number
    unitName: string
    value: number
  }[]
}

export const riceNoodles: UsdaFoodFixture = {
  fdcId: 168914,
  description: "Rice noodles, cooked",
  foodNutrients: [
    { nutrientId: 1003, unitName: "G", value: 1.79 },
    { nutrientId: 1004, unitName: "G", value: 0.2 },
    { nutrientId: 1005, unitName: "G", value: 24 },
    { nutrientId: 1062, unitName: "kJ", value: 454 },
    { nutrientId: 1008, unitName: "KCAL", value: 108 },
    { nutrientId: 1079, unitName: "G", value: 1 },
    { nutrientId: 2000, unitName: "G", value: 0.03 },
  ],
}

export const chickenBreast: UsdaFoodFixture = {
  fdcId: 2727569,
  description: "Chicken, breast, meat and skin, raw",
  foodNutrients: [
    { nutrientId: 1003, unitName: "G", value: 21.4 },
    { nutrientId: 1004, unitName: "G", value: 4.78 },
    { nutrientId: 1005, unitName: "G", value: -0.428 },
    { nutrientId: 2047, unitName: "KCAL", value: 127 },
    { nutrientId: 2048, unitName: "KCAL", value: 133 },
    { nutrientId: 1063, unitName: "G", value: 0 },
  ],
}

export const foodWithoutMacros: UsdaFoodFixture = {
  fdcId: 1,
  description: "Food without macros",
  foodNutrients: [{ nutrientId: 1008, unitName: "KCAL", value: 50 }],
}
