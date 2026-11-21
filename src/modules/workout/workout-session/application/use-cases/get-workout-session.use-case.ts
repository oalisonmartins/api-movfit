import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { CompletedWorkoutSession } from "../../domain/entities/completed-workout-session.entity"
import { CompletedWorkoutSessionRepository } from "../../domain/repositories/completed-workout-session.repository"
import { WorkoutSessionNotFoundError } from "../errors/workout-session-not-found.error"
import type { GetWorkoutSessionInput } from "../types/get-workout-session.type"

@Injectable()
export class GetWorkoutSessionUseCase {
  constructor(
    private readonly completedWorkoutSessionRepository: CompletedWorkoutSessionRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ workoutSessionId }: GetWorkoutSessionInput): Promise<CompletedWorkoutSession> {
    const workoutSession = await this.completedWorkoutSessionRepository.findOneById({
      userId: this.requestContext.getUserId(),
      workoutSessionId,
    })

    if (!workoutSession) {
      throw new WorkoutSessionNotFoundError()
    }

    return workoutSession
  }
}
