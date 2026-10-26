import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"

import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanPresenter } from "../../http/presenters/workout-plan.presenter"
import { GetActiveWorkoutPlanOutput } from "../types/get-active-workout-plan.types"

@Injectable()
export class GetActiveWorkoutPlanUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetActiveWorkoutPlanOutput> {
    const userId = this.requestContext.getUserId()

    const activeWorkoutPlan = await this.workoutPlanRepository.findActiveWithDays(userId)

    if (!activeWorkoutPlan) {
      return { workoutPlan: null }
    }

    return {
      workoutPlan: WorkoutPlanPresenter.toHttp({ workoutPlan: activeWorkoutPlan }),
    }
  }
}
