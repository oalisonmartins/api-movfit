import { Module } from "@nestjs/common"
import { DietModule } from "src/modules/diet/diet.module"
import { MacroTargetModule } from "src/modules/macro-target/macro-target.module"
import { NutritionLogController } from "src/modules/nutrition/nutrition-log/http/nutrition-log.controller"
import { ProfileModule } from "src/modules/profile/profile.module"
import { WorkoutModule } from "src/modules/workout/workout.module"
import { RequestContextService } from "src/shared/context/request-context.service"

import { GetNutritionProgressUseCase } from "../application/use-cases/get-nutrition-progress.use-case"
import { NutritionModule } from "../nutrition.module"
import { NutritionLogService } from "./application/services/nutrition-log.service"

@Module({
  imports: [DietModule, NutritionModule, DietModule, ProfileModule, WorkoutModule, MacroTargetModule],
  controllers: [NutritionLogController],
  providers: [GetNutritionProgressUseCase, NutritionLogService, RequestContextService],
  exports: [NutritionLogService],
})
export class NutritionLogModule {}
