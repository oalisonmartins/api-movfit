import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { SearchFoodsInput, SearchFoodsOutput } from "src/modules/food/application/types/search-foods.types";
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository";

@Injectable()
export class SearchFoodsUsecase {
  constructor(
    private readonly foodRepository: FoodRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(input: SearchFoodsInput): Promise<SearchFoodsOutput> {
    const userId = this.requestContext.getUserId();

    const foods = await this.foodRepository.findAll(userId, input);

    return { total: foods.length, foods };
  }
}
