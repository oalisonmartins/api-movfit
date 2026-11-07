import type { WorkoutSession } from "src/modules/workout/domain/entities/workout-session.entity"
import type { FindCompletedWorkoutSessionsByPeriodInput } from "./types/find-completed-workout-sessions-by-period.type"

export abstract class WorkoutSessionRepository {
  abstract findManyCompletedByPeriod(input: FindCompletedWorkoutSessionsByPeriodInput): Promise<WorkoutSession[]>
}
