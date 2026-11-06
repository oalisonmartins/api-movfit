export const WORKOUT_DAY_INCLUDE = {
  exercises: {
    where: {
      archivedAt: null,
    },
    orderBy: {
      order: "asc",
    },
    include: {
      plannedSets: {
        orderBy: {
          order: "asc",
        },
      },
    },
  },
} as const
