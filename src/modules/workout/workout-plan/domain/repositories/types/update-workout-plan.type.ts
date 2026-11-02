import type { CreateWorkoutDayInput, CreateWorkoutExerciseInput } from "./create-workout-plan.type"

export interface UpdateWorkoutExerciseRepositoryInput extends CreateWorkoutExerciseInput {
  id?: string
}

export interface UpdateWorkoutDayRepositoryInput extends Omit<CreateWorkoutDayInput, "weekDay" | "exercises"> {
  id: string
  exercises: UpdateWorkoutExerciseRepositoryInput[]
}

export interface UpdateWorkoutPlanRepositoryInput {
  workoutPlanId: string
  userId: string
  name: string
  workoutDays: UpdateWorkoutDayRepositoryInput[]
  archivedExerciseIds: string[]
  deletedExerciseIds: string[]
}
