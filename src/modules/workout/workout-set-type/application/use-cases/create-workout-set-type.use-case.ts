import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutSetTypeRepository } from "../../domain/repositories/workout-set-type.repository"
import { WorkoutSetTypeAlreadyExistsError } from "../errors/workout-set-type-already-exists.error"
import type { CreateWorkoutSetTypeInput, CreateWorkoutSetTypeOutput } from "../types/create-workout-set-type.type"

@Injectable()
export class CreateWorkoutSetTypeUseCase {
  constructor(
    private readonly workoutSetTypeRepository: WorkoutSetTypeRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateWorkoutSetTypeInput): Promise<CreateWorkoutSetTypeOutput> {
    const userId = this.requestContext.getUserId()
    const name = input.name.trim()
    const isWorkingSet = input.isWorkingSet ?? false

    const availableWorkoutSetTypes = await this.workoutSetTypeRepository.findAvailable(userId)
    const hasAvailableWithSameName = availableWorkoutSetTypes.some(
      workoutSetType => workoutSetType.name.toLowerCase() === name.toLowerCase(),
    )

    if (hasAvailableWithSameName) {
      throw new WorkoutSetTypeAlreadyExistsError()
    }

    const archivedWorkoutSetType = await this.workoutSetTypeRepository.findCustomByName({ name, userId })

    if (archivedWorkoutSetType) {
      return {
        workoutSetType: await this.workoutSetTypeRepository.restore({
          workoutSetTypeId: archivedWorkoutSetType.id,
          name,
          isWorkingSet,
        }),
      }
    }

    return {
      workoutSetType: await this.workoutSetTypeRepository.create({ userId, name, isWorkingSet }),
    }
  }
}
