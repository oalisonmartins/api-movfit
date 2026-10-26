import { TooLongWorkoutDayDurationError } from "src/modules/workout/application/errors/too-long-workout-day-duration.error"
import type { CreateWorkoutDayInput } from "../../domain/repositories/types/create-workout-plan.type"

interface AssertWorkoutDaysDurationWithinAvailabilityInput {
  workoutDays: CreateWorkoutDayInput[]
  availableTimePerDayInSeconds: number
}

export const assertWorkoutDaysDurationWithinAvailability = ({
  workoutDays,
  availableTimePerDayInSeconds,
}: AssertWorkoutDaysDurationWithinAvailabilityInput): void => {
  const hasTooLongWorkoutDay = workoutDays.some(
    workoutDay => workoutDay.estimatedDurationInSeconds > availableTimePerDayInSeconds,
  )

  if (hasTooLongWorkoutDay) {
    throw new TooLongWorkoutDayDurationError()
  }
}
