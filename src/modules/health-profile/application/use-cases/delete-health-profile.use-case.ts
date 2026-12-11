import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { HealthProfileRepository } from "../../domain/repositories/health-profile.repository"

@Injectable()
export class DeleteHealthProfileUseCase {
  constructor(
    private readonly healthProfileRepository: HealthProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<void> {
    const userId = this.requestContext.getUserId()
    await this.healthProfileRepository.delete(userId)
  }
}
