import type { CompletedWorkoutSession } from "../entities/completed-workout-session.entity"
import type { WorkoutSessionTarget } from "../entities/workout-session-target.entity"
import type {
  CreateCompletedWorkoutSessionInput,
  FindCompletedWorkoutSessionByClientIdInput,
  FindCompletedWorkoutSessionByIdInput,
  FindCompletedWorkoutSessionsByPeriodInput,
  FindWorkoutSessionTargetInput,
  FindWorkoutSetTypeIdsInput,
  WorkoutSetTypeReference,
} from "./types/completed-workout-session-repository.type"

export abstract class CompletedWorkoutSessionRepository {
  abstract findOneByClientId(input: FindCompletedWorkoutSessionByClientIdInput): Promise<CompletedWorkoutSession | null>
  abstract findOneById(input: FindCompletedWorkoutSessionByIdInput): Promise<CompletedWorkoutSession | null>
  abstract findManyByPeriod(input: FindCompletedWorkoutSessionsByPeriodInput): Promise<CompletedWorkoutSession[]>
  abstract findTarget(input: FindWorkoutSessionTargetInput): Promise<WorkoutSessionTarget | null>
  abstract findSetTypes(input: FindWorkoutSetTypeIdsInput): Promise<WorkoutSetTypeReference[]>
  abstract create(input: CreateCompletedWorkoutSessionInput): Promise<CompletedWorkoutSession>
}
