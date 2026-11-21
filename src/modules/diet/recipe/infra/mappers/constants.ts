export const INGREDIENT_FOODS_INCLUDE = {
  ingredientFoods: {
    orderBy: { createdAt: "desc" },
    include: {
      food: {
        select: { name: true },
      },
    },
  },
} as const
