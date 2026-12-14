import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RejectedExerciseRepository } from "../../domain/repositories/rejected-exercise.repository"
import { GetRejectedExercisesOutput } from "../types/get-rejected-exercises.type"

@Injectable()
export class GetRejectedExercisesUseCase {
  constructor(
    private readonly rejectedExerciseRepository: RejectedExerciseRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetRejectedExercisesOutput> {
    const userId = this.requestContext.getUserId()

    const rejectedExercises = await this.rejectedExerciseRepository.findAll(userId)

    return { rejectedExercises }
  }
}
