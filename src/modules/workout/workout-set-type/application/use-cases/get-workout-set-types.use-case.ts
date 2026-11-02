import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutSetTypeRepository } from "../../domain/repositories/workout-set-type.repository"
import type { GetWorkoutSetTypesOutput } from "../types/get-workout-set-types.type"

@Injectable()
export class GetWorkoutSetTypesUseCase {
  constructor(
    private readonly workoutSetTypeRepository: WorkoutSetTypeRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetWorkoutSetTypesOutput> {
    const userId = this.requestContext.getUserId()

    return { workoutSetTypes: await this.workoutSetTypeRepository.findAvailable(userId) }
  }
}
