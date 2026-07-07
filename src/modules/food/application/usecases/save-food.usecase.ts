import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { SaveFoodInput, SaveFoodOutput } from "src/modules/food/application/types/save-food.types";
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository";

@Injectable()
export class SaveFoodUsecase {
  constructor(
    private readonly foodRepository: FoodRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(input: SaveFoodInput): Promise<SaveFoodOutput> {
    const userId = this.requestContext.getUserId();

    const savedFood = await this.foodRepository.save(userId, {
      ...input,
      isRecipe: input.isRecipe ?? false,
    });

    return {
      id: savedFood.id,
      name: savedFood.name,
      source: savedFood.source,
      isRecipe: savedFood.isRecipe,
      description: savedFood.description,
      coverImageUrl: savedFood.coverImageUrl,
      caloriePer100gInKcal: savedFood.caloriePer100gInKcal,
      proteinPer100gInGrams: savedFood.proteinPer100gInGrams,
      carbPer100gInGrams: savedFood.carbPer100gInGrams,
      fatPer100gInGrams: savedFood.fatPer100gInGrams,
    };
  }
}
