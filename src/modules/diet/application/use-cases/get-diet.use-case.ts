import { Injectable } from "@nestjs/common"
import { GetDietInput } from "src/modules/diet/application/types/get-diet.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { Diet } from "../../domain/entities/diet.entity"
import { DietNotFoundError } from "../errors/diet-not-found.error"

@Injectable()
export class GetDietUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetDietInput): Promise<Diet> {
    const userId = this.requestContext.getUserId()

    const diet = await this.dietRepository.findOne(userId, {
      id: input.dietId,
    })

    if (diet === null) {
      throw new DietNotFoundError()
    }

    return diet
  }
}
