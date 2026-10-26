import { InvalidWorkoutDaysQuantityError } from "src/modules/workout/application/errors/invalid-workout-days-quantity.error"
import type { CreateWorkoutDayInput } from "../../domain/repositories/types/create-workout-plan.type"

interface AssertTrainingDaysWithinAvailabilityInput {
  workoutDays: CreateWorkoutDayInput[]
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
