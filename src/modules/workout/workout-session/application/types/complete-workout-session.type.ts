export interface CompleteWorkoutSessionSetInput {
  typeId: string
  isPlanned?: boolean
  reps: number | null
  weight: number | null
  repsInReserve: number | null
  notes: string | null
  completedAt: Date | null
}

export interface CompleteWorkoutSessionExerciseInput {
  workoutExerciseId: string
  sets: CompleteWorkoutSessionSetInput[]
}

export interface CompleteWorkoutSessionInput {
  clientId?: string
  workoutDayId: string
  startedAt: Date
  completedAt: Date
  totalRestedTimeInSeconds: number
  exercises: CompleteWorkoutSessionExerciseInput[]
}
