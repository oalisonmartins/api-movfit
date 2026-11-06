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
    include: {
      recipe: {
        select: { name: true },
      },
    },
  },
  nutritionEntries: {
    orderBy: { consumedAt: "desc" },
  },
} as const
