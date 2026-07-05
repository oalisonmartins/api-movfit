import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DietModule } from "src/modules/diet/diet.module";
import { NutritionLogController } from "src/modules/nutrition/nutrition-log/http/nutrition-log.controller";
import { ProfilesModule } from "src/modules/profiles/profiles.module";

import { NutritionModule } from "../nutrition.module";
import { NutritionLogService } from "./application/services/nutrition-log.service";

@Module({
  imports: [DietModule, ProfilesModule, NutritionModule],
  controllers: [NutritionLogController],
  providers: [NutritionLogService, RequestContextService],
  exports: [NutritionLogService],
})
export class NutritionLogModule {}
