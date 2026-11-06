export const sortMealsByScheduleTime = <TMeal extends { scheduledTimeInSeconds: number }>(meals: TMeal[]): TMeal[] => {
  if (meals.length < 2) {
    return meals
  } else {
    const pivot = meals[0]
    const minors = meals.slice(1).filter(meal => meal.scheduledTimeInSeconds <= pivot.scheduledTimeInSeconds)
    const larger = meals.slice(1).filter(meal => meal.scheduledTimeInSeconds > pivot.scheduledTimeInSeconds)

    return sortMealsByScheduleTime(minors).concat([pivot], sortMealsByScheduleTime(larger))
  }
}
