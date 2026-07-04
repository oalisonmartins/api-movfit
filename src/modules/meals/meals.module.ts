import { Module } from '@nestjs/common'
import { DatabaseModule } from 'src/infra/database/database.module'
import { PrismaMealsRepository } from 'src/infra/prisma/repositories/meals/prisma-meals.repository'
import { MealsRepository } from 'src/modules/meals/repositories/meals.repository'

@Module({
  imports: [DatabaseModule],
  exports: [MealsRepository],
  providers: [
    {
      provide: MealsRepository,
      useClass: PrismaMealsRepository,
    },
  ],
})
export class MealsModule {}
