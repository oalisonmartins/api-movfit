import { InvalidWorkoutDaysQuantityError } from "src/modules/workout/application/errors/invalid-workout-days-quantity.error"
import type { WorkoutDayInput } from "../types/workout-day-input.type"

interface AssertTrainingDaysWithinAvailabilityInput {
  workoutDays: Pick<WorkoutDayInput, "isRest">[]
  availableDaysPerWeek: number
}

export const assertTrainingDaysWithinAvailability = ({
  workoutDays,
  availableDaysPerWeek,
}: AssertTrainingDaysWithinAvailabilityInput): void => {
  const trainingDays = workoutDays.filter(workoutDay => !workoutDay.isRest).length

  if (trainingDays > availableDaysPerWeek) {
    throw new InvalidWorkoutDaysQuantityError()
  }
}
