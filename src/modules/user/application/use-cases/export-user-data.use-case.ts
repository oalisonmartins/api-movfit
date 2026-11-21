import { Injectable } from "@nestjs/common"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { UserRepository } from "../../domain/repositories/user.repository"
import type { ExportUserDataOutput } from "../types/export-user-data.type"

@Injectable()
export class ExportUserDataUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<ExportUserDataOutput> {
    const data = await this.userRepository.findDataExport(this.requestContext.getUserId())

    if (data === null) {
      throw new UserNotFoundError()
    }

    return { exportedAt: new Date(), data }
  }
}
