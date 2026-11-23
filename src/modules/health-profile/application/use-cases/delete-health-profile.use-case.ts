import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { HealthProfileRepository } from "../../domain/repositories/health-profile.repository"

/** Retira o consentimento: os dados de saúde são apagados e as metas voltam a ignorá-los. */
@Injectable()
export class DeleteHealthProfileUseCase {
  constructor(
    private readonly healthProfileRepository: HealthProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<void> {
    await this.healthProfileRepository.delete(this.requestContext.getUserId())
  }
}
