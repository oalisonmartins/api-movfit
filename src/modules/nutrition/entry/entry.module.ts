import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DatabaseModule } from 'src/infra/database/database.module'
import { PrismaNutritionEntryRepository } from 'src/infra/prisma/repositories/nutrition/prisma-nutrition-entry.repository'
import { DietModule } from 'src/modules/diet/diet.module'
import { MealsModule } from 'src/modules/meals/meals.module'
import { NutritionEntryController } from 'src/modules/nutrition/entry/controllers/entry.controller'
import { NutritionEntryRepository } from 'src/modules/nutrition/entry/repositories/entry.repository'
import { AddNutritionEntryUseCase } from 'src/modules/nutrition/entry/use-cases/add-entry.use-case'
import { ProfilesModule } from 'src/modules/profiles/profiles.module'

@Module({
  imports: [DatabaseModule, ProfilesModule, DietModule, MealsModule],
  controllers: [NutritionEntryController],
  exports: [NutritionEntryRepository],
  providers: [
    AddNutritionEntryUseCase,
    RequestContextService,
    {
      provide: NutritionEntryRepository,
      useClass: PrismaNutritionEntryRepository,
    },
  ],
})
export class NutritionEntryModule {}
