import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DatabaseModule } from 'src/infra/database/database.module'
import { PrismaWorkoutPreferenceRepository } from 'src/infra/prisma/repositories/workout/prisma-workout-preference.repository'
import { WorkoutPreferenceController } from 'src/modules/workout/preference/controllers/workout-preference.controller'
import { WorkoutPreferencesRepository } from 'src/modules/workout/preference/repositories/workout-preference.repository'
import { GetWorkoutPreferenceUseCase } from 'src/modules/workout/preference/use-cases/get-workout-preference.use-case'

@Module({
  imports: [DatabaseModule],
  controllers: [WorkoutPreferenceController],
  exports: [WorkoutPreferencesRepository],
  providers: [
    GetWorkoutPreferenceUseCase,
    RequestContextService,
    {
      provide: WorkoutPreferencesRepository,
      useClass: PrismaWorkoutPreferenceRepository,
    },
  ],
})
export class WorkoutPreferenceModule {}
