import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DietModule } from "src/modules/diet/diet.module"
import { MealModule } from "src/modules/diet/meal/meal.module"
import { FoodModule } from "src/modules/food/food.module"
import { AddNutritionEntryUsecase } from "src/modules/nutrition/nutrition-entry/application/usecases/add-nutrition-entry.usecase"
import { NutritionEntryController } from "src/modules/nutrition/nutrition-entry/http/nutrition-entry.controller"
import { ProfileModule } from "src/modules/profile/profile.module"
import { NutritionModule } from "../nutrition.module"
import { GetNutritionEntriesUsecase } from "./application/usecases/get-nutrition-entries.usecase"

@Module({
  imports: [ProfileModule, FoodModule, DietModule, MealModule, NutritionModule],
  controllers: [NutritionEntryController],
  providers: [AddNutritionEntryUsecase, GetNutritionEntriesUsecase, RequestContextService],
})
export class NutritionEntryModule {}
