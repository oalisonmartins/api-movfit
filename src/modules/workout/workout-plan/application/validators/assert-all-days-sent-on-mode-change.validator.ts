import { WorkoutPlanModeChangeRequiresAllDaysError } from "../errors/workout-plan-mode-change-requires-all-days.error"

interface AssertAllDaysSentOnModeChangeInput {
  storedWorkoutDayIds: string[]
  receivedWorkoutDayIds: string[]
}

export const assertAllDaysSentOnModeChange = ({
  storedWorkoutDayIds,
  receivedWorkoutDayIds,
}: AssertAllDaysSentOnModeChangeInput): void => {
  const receivedIds = new Set(receivedWorkoutDayIds)

  if (storedWorkoutDayIds.some(workoutDayId => !receivedIds.has(workoutDayId))) {
    throw new WorkoutPlanModeChangeRequiresAllDaysError()
  }
}
