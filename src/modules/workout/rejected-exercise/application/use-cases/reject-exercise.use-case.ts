import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RejectedExerciseRepository } from "../../domain/repositories/rejected-exercise.repository"
import { RejectExerciseInput, RejectExerciseOutput } from "../types/reject-exercise.type"

@Injectable()
export class RejectExerciseUseCase {
  constructor(
    private readonly rejectedExerciseRepository: RejectedExerciseRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ exerciseId, name }: RejectExerciseInput): Promise<RejectExerciseOutput> {
    const userId = this.requestContext.getUserId()

    const rejectedExercise = await this.rejectedExerciseRepository.upsert({
      userId,
      exerciseId,
      name,
    })

    return { rejectedExercise }
  }
}
