import { TooLongWorkoutDayDurationError } from "src/modules/workout/application/errors/too-long-workout-day-duration.error"
import type { WorkoutDayInput } from "../types/workout-day-input.type"

interface AssertWorkoutDaysDurationWithinAvailabilityInput {
  workoutDays: WorkoutDayInput[]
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
