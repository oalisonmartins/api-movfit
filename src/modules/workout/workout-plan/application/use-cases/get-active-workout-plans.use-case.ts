import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"

@Injectable()
export class GetActiveWorkoutPlansUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<WorkoutPlan[]> {
    const userId = this.requestContext.getUserId()

    const activeWorkoutPlans = await this.workoutPlanRepository.findMany(userId, true)

    return activeWorkoutPlans
  }
}
