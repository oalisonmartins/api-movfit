import { Injectable } from "@nestjs/common"
import { HydrationEntryNotFoundError } from "src/modules/hydration/application/errors/hydration-entry-not-found.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { HydrationEntryRepository } from "../../domain/repositories/hydration-entry.repository"

interface Input {
  hydrationEntryId: string
  hydrationLogId: string
}

@Injectable()
export class DeleteHydrationEntryUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ hydrationEntryId, hydrationLogId }: Input) {
    const userId = this.requestContext.getUserId()

    const hydrationEntryToDelete = await this.hydrationEntryRepository.findOne({
      id: hydrationEntryId,
      hydrationLogId,
      userId,
    })

    if (hydrationEntryToDelete === null) {
      throw new HydrationEntryNotFoundError()
    }

    await this.hydrationEntryRepository.delete({
      hydrationEntryId,
      hydrationLogId,
      userId,
    })
  }
}
