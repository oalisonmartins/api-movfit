import { Module } from "@nestjs/common";
import { DatabaseModule } from "src/infra/database/database.module";
import { MealRepository } from "src/modules/diet/meal/domain/repositories/meal.repository";
import { PrismaMealRepository } from "src/modules/diet/meal/infrastructure/repositories/prisma-meal.repository";

@Module({
  imports: [DatabaseModule],
  exports: [MealRepository],
  providers: [
    {
      provide: MealRepository,
      useClass: PrismaMealRepository,
    },
  ],
})
export class MealModule {}
