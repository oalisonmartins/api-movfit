import type { WorkoutSetTypeKey } from "src/modules/workout/workout-set-type/domain/enums/workout-set-type-key.enum"

export interface FindCompletedWorkoutSessionByClientIdInput {
  userId: string
  clientId: string
}

export interface FindCompletedWorkoutSessionByIdInput {
  userId: string
  workoutSessionId: string
}

export interface FindCompletedWorkoutSessionsByPeriodInput {
  userId: string
  from: Date
  to: Date
}

export interface FindWorkoutSessionTargetInput {
  userId: string
  workoutDayId: string
}

export interface FindWorkoutSetTypeIdsInput {
  userId: string
  keys: WorkoutSetTypeKey[]
  customIds: string[]
}

export interface WorkoutSetTypeReference {
  id: string
  key: WorkoutSetTypeKey | null
}

export interface CreateCompletedWorkoutSessionSetInput {
  workoutExerciseId: string
  order: number
  typeId: string
  isPlanned: boolean
  reps: number | null
  weightInKg: number | null
  repsInReserve: number | null
  notes: string | null
  completedAt: Date | null
}

export interface CreateCompletedWorkoutSessionInput {
  userId: string
  clientId: string | null
  workoutDayId: string
  startedAt: Date
  completedAt: Date
  totalRestedTimeInSeconds: number
  sets: CreateCompletedWorkoutSessionSetInput[]
}
