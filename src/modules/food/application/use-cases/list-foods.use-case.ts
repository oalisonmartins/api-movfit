import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { ListFoodsInput, ListFoodsOutput } from "src/modules/food/application/types/list-foods.type"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { FoodPresenter } from "../../http/presenters/food.presenter"

@Injectable()
export class ListFoodsUseCase {
  constructor(
    private readonly foodRepository: FoodRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: ListFoodsInput): Promise<ListFoodsOutput> {
    const language = this.requestContext.getLanguage()

    const foods = await this.foodRepository.findMany(language, {
      name: input.name,
      limit: input.limit,
      offset: input.offset,
    })

    return {
      foods: foods.map(food => FoodPresenter.toHttp({ food })),
    }
  }
}
