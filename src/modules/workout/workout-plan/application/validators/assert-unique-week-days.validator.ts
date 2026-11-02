import { DuplicatedWorkoutWeekDayError } from "../errors/duplicated-workout-week-day.error"
import type { WorkoutDayInput } from "../types/workout-day-input.type"

export const assertUniqueWeekDays = (workoutDays: WorkoutDayInput[]): void => {
  const weekDays = new Set(workoutDays.map(workoutDay => workoutDay.weekDay))

  if (weekDays.size !== workoutDays.length) {
    throw new DuplicatedWorkoutWeekDayError()
  }
}
