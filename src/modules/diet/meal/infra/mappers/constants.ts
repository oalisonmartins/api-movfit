export const MEAL_RECIPE_INCLUDE = {
  recipe: {
    select: { name: true },
  },
} as const

export const MEAL_INCLUDE = {
  foods: {
    orderBy: { createdAt: "desc" },
    include: {
      food: {
        select: { name: true },
      },
    },
  },
  recipes: {
    orderBy: { createdAt: "desc" },
    include: MEAL_RECIPE_INCLUDE,
  },
  nutritionEntries: {
    orderBy: { consumedAt: "desc" },
  },
} as const
