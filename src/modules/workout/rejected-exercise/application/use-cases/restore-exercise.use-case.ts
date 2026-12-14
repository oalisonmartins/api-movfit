import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RejectedExerciseRepository } from "../../domain/repositories/rejected-exercise.repository"
import type { RestoreExerciseInput } from "../types/restore-exercise.type"

@Injectable()
export class RestoreExerciseUseCase {
  constructor(
    private readonly rejectedExerciseRepository: RejectedExerciseRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ exerciseId }: RestoreExerciseInput): Promise<void> {
    const userId = this.requestContext.getUserId()

    await this.rejectedExerciseRepository.delete({ userId, exerciseId })
  }
}
