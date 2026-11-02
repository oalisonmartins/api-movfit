export const WORKOUT_DAYS_INCLUDE = {
  workoutDays: {
    include: {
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
    },
  },
} as const
