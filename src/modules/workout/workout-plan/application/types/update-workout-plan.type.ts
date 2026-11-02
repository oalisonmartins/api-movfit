import { HttpOutput } from "../../http/presenters/workout-plan.presenter"
import type { WorkoutDayInput, WorkoutExerciseInput } from "./workout-day-input.type"

export interface UpdateWorkoutExerciseInput extends WorkoutExerciseInput {
  id?: string
}

export interface UpdateWorkoutDayInput extends WorkoutDayInput {
  id: string
  exercises: UpdateWorkoutExerciseInput[]
}

export interface UpdateWorkoutPlanInput {
  workoutPlanId: string
  name: string
  workoutDays: UpdateWorkoutDayInput[]
}

export interface UpdateWorkoutPlanOutput {
  workoutPlan: HttpOutput
}
