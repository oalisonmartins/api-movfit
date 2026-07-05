import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DietModule } from "src/modules/diet/diet.module";
import { MealModule } from "src/modules/diet/meal/meal.module";
import { AddNutritionEntryUsecase } from "src/modules/nutrition/nutrition-entry/application/usecases/add-nutrition-entry.usecase";
import { NutritionEntryController } from "src/modules/nutrition/nutrition-entry/http/nutrition-entry.controller";
import { ProfilesModule } from "src/modules/profiles/profiles.module";

import { NutritionModule } from "../nutrition.module";

@Module({
  imports: [ProfilesModule, DietModule, MealModule, NutritionModule],
  controllers: [NutritionEntryController],
  providers: [AddNutritionEntryUsecase, RequestContextService],
})
export class NutritionEntryModule {}
