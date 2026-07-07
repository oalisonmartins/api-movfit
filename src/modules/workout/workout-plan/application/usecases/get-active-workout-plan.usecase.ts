import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";

import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository";
import { GetActiveWorkoutPlanOutput } from "../types/get-active-workout-plan.types";

@Injectable()
export class GetActiveWorkoutPlanUsecase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(): Promise<GetActiveWorkoutPlanOutput> {
    const userId = this.requestContext.getUserId();

    const activeWorkoutPlan = await this.workoutPlanRepository.findOne(userId, true);

    if (!activeWorkoutPlan) {
      return {
        workoutPlan: null,
      };
    }

    return {
      workoutPlan: {
        id: activeWorkoutPlan.id,
        name: activeWorkoutPlan.name,
        goal: activeWorkoutPlan.goal,
        createdAt: activeWorkoutPlan.createdAt,
        updatedAt: activeWorkoutPlan.updatedAt,
      },
    };
  }
}
