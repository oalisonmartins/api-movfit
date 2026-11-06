import type { WorkoutDay } from "src/modules/workout/domain/entities/workout-day.entity"
import type { UpdateWorkoutDayInput } from "./update-workout-plan.type"

export interface WorkoutPlanChangesInput {
  storedWorkoutDays: WorkoutDay[]
  workoutDays: UpdateWorkoutDayInput[]
}
