import { Module } from "@nestjs/common"
import { DietModule } from "src/modules/diet/diet.module"
import { MealModule } from "src/modules/diet/meal/meal.module"
import { FoodModule } from "src/modules/food/food.module"
import { AddNutritionEntryUseCase } from "src/modules/nutrition/nutrition-entry/application/use-cases/add-nutrition-entry.use-case"
import { NutritionEntryController } from "src/modules/nutrition/nutrition-entry/http/nutrition-entry.controller"
import { ProfileModule } from "src/modules/profile/profile.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { NutritionModule } from "../nutrition.module"
import { GetNutritionEntriesUseCase } from "./application/use-cases/get-nutrition-entries.use-case"

@Module({
  imports: [ProfileModule, FoodModule, DietModule, MealModule, NutritionModule],
  controllers: [NutritionEntryController],
  providers: [AddNutritionEntryUseCase, GetNutritionEntriesUseCase, RequestContextService],
})
export class NutritionEntryModule {}
