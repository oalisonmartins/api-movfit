import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { Page, Pagination } from "src/shared/types/page.type"
import { resolvePagination } from "src/shared/utils/resolve-pagination.util"
import { toPage } from "src/shared/utils/to-page.util"
import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"

@Injectable()
export class GetWorkoutPlansUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: Partial<Pagination>): Promise<Page<WorkoutPlan>> {
    const userId = this.requestContext.getUserId()
    const pagination = resolvePagination(input)

    const workoutPlans = await this.workoutPlanRepository.findMany(userId, undefined, {
      limit: pagination.limit + 1,
      offset: pagination.offset,
    })

    return toPage(workoutPlans, pagination)
  }
}
