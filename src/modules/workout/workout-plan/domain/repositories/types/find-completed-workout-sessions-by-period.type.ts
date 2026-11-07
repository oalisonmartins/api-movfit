export interface FindCompletedWorkoutSessionsByPeriodInput {
  userId: string
  workoutPlanId: string
  from: Date
  to: Date
}
