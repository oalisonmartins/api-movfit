import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { PrismaWorkoutPreferenceRepository } from "src/infra/database/prisma/repositories/workout/prisma-workout-preference.repository";
import { WorkoutPreferenceController } from "src/modules/workout/preference/controllers/workout-preference.controller";
import { WorkoutPreferenceRepository } from "src/modules/workout/preference/repositories/workout-preference.repository";
import { GetWorkoutPreferenceUseCase } from "src/modules/workout/preference/use-cases/get-workout-preference.use-case";

@Module({
  imports: [DatabaseModule],
  controllers: [WorkoutPreferenceController],
  exports: [WorkoutPreferenceRepository],
  providers: [
    GetWorkoutPreferenceUseCase,
    RequestContextService,
    {
      provide: WorkoutPreferenceRepository,
      useClass: PrismaWorkoutPreferenceRepository,
    },
  ],
})
export class WorkoutPreferenceModule {}
