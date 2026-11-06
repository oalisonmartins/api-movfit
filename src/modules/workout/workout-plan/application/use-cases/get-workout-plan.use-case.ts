import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import { GetWorkoutPlanInput } from "../types/get-workout-plan.type"

@Injectable()
export class GetWorkoutPlanUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetWorkoutPlanInput): Promise<WorkoutPlan> {
    const userId = this.requestContext.getUserId()

    const workoutPlan = await this.workoutPlanRepository.findOneById(userId, input.workoutPlanId)

    if (workoutPlan === null) {
      throw new WorkoutPlanNotFoundError()
    }

    return workoutPlan
  }
}
