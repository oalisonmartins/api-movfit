import { Module } from "@nestjs/common";
import { DatabaseModule } from "src/infra/database/database.module";
import { PrismaNutritionEntryRepository } from "src/modules/nutrition/nutrition-entry/infrastructure/repositories/prisma-nutrition-entry.repository";
import { PrismaNutritionLogRepository } from "src/modules/nutrition/nutrition-log/infrastructure/repositories/prisma-nutrition-log.repository";

import { DietModule } from "../diet/diet.module";
import { NutritionEntryRepository } from "./nutrition-entry/domain/repositories/nutrition-entry.repository";
import { NutritionLogService } from "./nutrition-log/application/services/nutrition-log.service";
import { NutritionLogRepository } from "./nutrition-log/domain/repositories/nutrition-log.repository";

@Module({
  imports: [DatabaseModule, DietModule],
  exports: [NutritionEntryRepository, NutritionLogRepository],
  providers: [
    NutritionLogService,
    {
      provide: NutritionEntryRepository,
      useClass: PrismaNutritionEntryRepository,
    },
    {
      provide: NutritionLogRepository,
      useClass: PrismaNutritionLogRepository,
    },
  ],
})
export class NutritionModule {}
