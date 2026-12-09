import { Injectable } from "@nestjs/common"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { Page, Pagination } from "src/shared/types/page.type"
import { resolvePagination } from "src/shared/utils/resolve-pagination.util"
import { toPage } from "src/shared/utils/to-page.util"
import { Diet } from "../../domain/entities/diet.entity"

@Injectable()
export class GetDietsUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: Partial<Pagination>): Promise<Page<Diet>> {
    const userId = this.requestContext.getUserId()
    const pagination = resolvePagination(input)

    const diets = await this.dietRepository.findMany(userId, undefined, {
      limit: pagination.limit + 1,
      offset: pagination.offset,
    })

    return toPage(diets, pagination)
  }
}
