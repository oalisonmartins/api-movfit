import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { DEFAULT_WORKOUT_SET_TYPE_KEY } from "../../domain/enums/workout-set-type-key.enum"
import { WorkoutSetTypeRepository } from "../../domain/repositories/workout-set-type.repository"
import { SystemWorkoutSetTypeNotFoundError } from "../errors/system-workout-set-type-not-found.error"
import { WorkoutSetTypeNotFoundError } from "../errors/workout-set-type-not-found.error"
import type { DeleteWorkoutSetTypeInput } from "../types/delete-workout-set-type.type"

@Injectable()
export class DeleteWorkoutSetTypeUseCase {
  constructor(
    private readonly workoutSetTypeRepository: WorkoutSetTypeRepository,
    private readonly requestContext: RequestContextService,
    private readonly transactionService: TransactionRunner,
  ) {}

  async execute({ workoutSetTypeId }: DeleteWorkoutSetTypeInput): Promise<void> {
    const userId = this.requestContext.getUserId()

    const [workoutSetType, defaultWorkoutSetType] = await Promise.all([
      this.workoutSetTypeRepository.findCustomById({ workoutSetTypeId, userId }),
      this.workoutSetTypeRepository.findSystemByKey(DEFAULT_WORKOUT_SET_TYPE_KEY),
    ])

    if (!workoutSetType) {
      throw new WorkoutSetTypeNotFoundError()
    }

    if (!defaultWorkoutSetType) {
      throw new SystemWorkoutSetTypeNotFoundError()
    }

    const hasPerformedSets = await this.workoutSetTypeRepository.hasPerformedSets(workoutSetType.id)

    await this.transactionService.run(async () => {
      await this.workoutSetTypeRepository.replaceInPlannedSets({
        fromWorkoutSetTypeId: workoutSetType.id,
        toWorkoutSetTypeId: defaultWorkoutSetType.id,
      })

      if (hasPerformedSets) {
        await this.workoutSetTypeRepository.archive(workoutSetType.id)
        return
      }

      await this.workoutSetTypeRepository.delete(workoutSetType.id)
    })
  }
}
