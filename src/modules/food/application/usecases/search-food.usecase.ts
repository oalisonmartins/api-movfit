import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { SearchFoodInput, SearchFoodOutput } from "src/modules/food/application/types/search-food.types"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { FoodPresenter } from "../../http/presenters/food.presenter"

@Injectable()
export class SearchFoodUsecase {
  constructor(
    private readonly foodRepository: FoodRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: SearchFoodInput): Promise<SearchFoodOutput> {
    const language = this.requestContext.getLanguage()

    const { limit, offset } = input

    const foods = await this.foodRepository.findMany(language, {
      name: input.name,
      limit,
      offset,
    })

    return {
      foods: foods.map(food => FoodPresenter.toHttp({ food })),
    }
  }
}
