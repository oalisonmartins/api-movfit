import type { WorkoutSetTypeKey } from "src/modules/workout/workout-set-type/domain/enums/workout-set-type-key.enum"

export interface CompletedWorkoutSessionSet {
  id: string
  order: number
  typeId: string
  typeKey: WorkoutSetTypeKey | null
  isPlanned: boolean
  reps: number | null
  weightInKg: number | null
  repsInReserve: number | null
  notes: string | null
  completedAt: Date | null
}

export interface CompletedWorkoutSessionExercise {
  workoutExerciseId: string
  name: string
  isBodyweight: boolean
  restTimeInSeconds: number
  sets: CompletedWorkoutSessionSet[]
}

export interface CompletedWorkoutSession {
  id: string
  clientId: string | null
  userId: string
  workoutPlanId: string
  workoutDayId: string
  name: string
  startedAt: Date
  completedAt: Date
  totalRestedTimeInSeconds: number
  exercises: CompletedWorkoutSessionExercise[]
  createdAt: Date
}
