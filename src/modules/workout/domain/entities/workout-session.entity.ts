export class WorkoutSession {
  id!: string
  userId!: string
  workoutDayId!: string
  startedAt!: Date
  completedAt!: Date | null
  totalRestedTimeInSeconds!: number
  createdAt!: Date
  updatedAt!: Date
}
