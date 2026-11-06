import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import { ActivateWorkoutPlanInput } from "../types/activate-workout-plan.type"

@Injectable()
export class ActivateWorkoutPlanUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: ActivateWorkoutPlanInput): Promise<void> {
    const userId = this.requestContext.getUserId()

    const workoutPlan = await this.workoutPlanRepository.findOneById(userId, input.workoutPlanId)

    if (workoutPlan === null) {
      throw new WorkoutPlanNotFoundError()
    }

    await this.workoutPlanRepository.activate(userId, workoutPlan.id)
  }
}
