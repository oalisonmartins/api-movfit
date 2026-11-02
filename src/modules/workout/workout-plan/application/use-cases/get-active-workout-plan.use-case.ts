import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"

@Injectable()
export class GetActiveWorkoutPlanUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<WorkoutPlan | null> {
    const userId = this.requestContext.getUserId()

    const activeWorkoutPlan = await this.workoutPlanRepository.findActiveWithDays(userId)

    return activeWorkoutPlan
  }
}
