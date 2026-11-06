import type { WorkoutDay } from "src/modules/workout/domain/entities/workout-day.entity"
import type { FindWorkoutDaysByWorkoutPlanIdInput } from "./types/find-workout-days-by-workout-plan-id.type"

export abstract class WorkoutDayRepository {
  abstract findManyByWorkoutPlanId(input: FindWorkoutDaysByWorkoutPlanIdInput): Promise<WorkoutDay[]>
}
