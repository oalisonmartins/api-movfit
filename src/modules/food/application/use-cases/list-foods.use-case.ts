import { Injectable, Logger } from "@nestjs/common"
import { ListFoodsInput, ListFoodsOutput } from "src/modules/food/application/types/list-foods.type"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { FoodSearchCatalog } from "../../domain/contracts/food-search-catalog.contract"
import { Food } from "../../domain/entities/food.entity"
import { FoodPresenter } from "../../http/presenters/food.presenter"
import { FoodCatalogUnavailableError } from "../errors/food-catalog-unavailable.error"

const MIN_CATALOG_QUERY_LENGTH = 3
const CATALOG_NAME_LANGUAGE = "en"

interface SearchCatalogInput {
  language: string
  input: ListFoodsInput
  localFoods: Food[]
}

@Injectable()
export class ListFoodsUseCase {
  private readonly logger = new Logger(ListFoodsUseCase.name)

  constructor(
    private readonly foodRepository: FoodRepository,
    private readonly foodSearchCatalog: FoodSearchCatalog,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: ListFoodsInput): Promise<ListFoodsOutput> {
    const language = this.requestContext.getLanguage()

    const localFoods = await this.foodRepository.findMany(language, {
      name: input.name,
      limit: input.limit,
      offset: input.offset,
    })
    const catalogFoods = await this.searchCatalog({ language, input, localFoods })

    return {
      foods: [...localFoods, ...catalogFoods].map(food => FoodPresenter.toHttp({ food })),
    }
  }

  private async searchCatalog({ language, input, localFoods }: SearchCatalogInput): Promise<Food[]> {
    const query = input.name?.trim() ?? ""
    const missingCount = input.limit - localFoods.length

    if (query.length < MIN_CATALOG_QUERY_LENGTH || input.offset > 0 || missingCount <= 0) return []

    try {
      const items = await this.foodSearchCatalog.search({ query, limit: input.limit })
      const savedFoods = await this.foodRepository.saveSearchCatalogFoods({
        language,
        source: "USDA",
        nameLanguage: CATALOG_NAME_LANGUAGE,
        items,
      })
      const localFoodIds = new Set(localFoods.map(food => food.id))

      return savedFoods.filter(food => !localFoodIds.has(food.id)).slice(0, missingCount)
    } catch (error) {
      if (!(error instanceof FoodCatalogUnavailableError)) throw error

      this.logger.warn(`USDA FoodData Central indisponível: ${error.message}`)

      return []
    }
  }
}
