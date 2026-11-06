import { Injectable } from "@nestjs/common"
import { WorkoutDay } from "src/modules/workout/domain/entities/workout-day.entity"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutDayRepository } from "../../domain/repositories/workout-day.repository"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import { GetWorkoutPlanDaysInput } from "../types/get-workout-plan-days.type"

@Injectable()
export class GetWorkoutPlanDaysUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly workoutDayRepository: WorkoutDayRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetWorkoutPlanDaysInput): Promise<WorkoutDay[]> {
    const userId = this.requestContext.getUserId()

    const workoutPlan = await this.workoutPlanRepository.findOneById(userId, input.workoutPlanId)

    if (workoutPlan === null) {
      throw new WorkoutPlanNotFoundError()
    }

    const workoutDays = await this.workoutDayRepository.findManyByWorkoutPlanId({
      userId,
      workoutPlanId: workoutPlan.id,
    })

    return workoutDays
  }
}
