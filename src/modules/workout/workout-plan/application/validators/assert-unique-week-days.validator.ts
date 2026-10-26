import type { CreateWorkoutDayInput } from "../../domain/repositories/types/create-workout-plan.type"
import { DuplicatedWorkoutWeekDayError } from "../errors/duplicated-workout-week-day.error"

export const assertUniqueWeekDays = (workoutDays: CreateWorkoutDayInput[]): void => {
  const weekDays = new Set(workoutDays.map(workoutDay => workoutDay.weekDay))

  if (weekDays.size !== workoutDays.length) {
    throw new DuplicatedWorkoutWeekDayError()
  }
}
