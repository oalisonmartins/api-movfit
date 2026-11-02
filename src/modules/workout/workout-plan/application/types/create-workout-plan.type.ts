import type { WorkoutDayInput } from "./workout-day-input.type"

export interface CreateWorkoutPlanInput {
  name: string
  workoutDays: WorkoutDayInput[]
}
