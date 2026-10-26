type Meal = {
  name: string
  scheduledTimeInSeconds: number
  foods: {
    foodId: string
    amountInGrams: number
  }[]
}

export const sortMealsByScheduleTime = (meals: Meal[]): Meal[] => {
  if (meals.length < 2) {
    return meals
  } else {
    const pivot = meals[0]
    const minors = meals.slice(1).filter(meal => meal.scheduledTimeInSeconds <= pivot.scheduledTimeInSeconds)
    const larger = meals.slice(1).filter(meal => meal.scheduledTimeInSeconds > pivot.scheduledTimeInSeconds)

    return sortMealsByScheduleTime(minors).concat([pivot], sortMealsByScheduleTime(larger))
  }
}
