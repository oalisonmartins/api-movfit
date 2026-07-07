import { Module } from "@nestjs/common";
import { DatabaseModule } from "src/infra/database/database.module";
import { PrismaWorkoutPlanRepository } from "src/modules/workout/workout-plan/infrastructure/repositories/prisma-workout-plan.repository";
import { PrismaWorkoutPreferenceRepository } from "src/modules/workout/workout-preference/infrastructure/repositories/prisma-workout-preference.repository";

import { WorkoutPlanRepository } from "./workout-plan/domain/repositories/workout-plan.repository";
import { WorkoutPreferenceRepository } from "./workout-preference/domain/repositories/workout-preference.repository";

@Module({
  imports: [DatabaseModule],
  providers: [
    {
      provide: WorkoutPreferenceRepository,
      useClass: PrismaWorkoutPreferenceRepository,
    },
    {
      provide: WorkoutPlanRepository,
      useClass: PrismaWorkoutPlanRepository,
    },
  ],
  exports: [WorkoutPreferenceRepository, WorkoutPlanRepository],
})
export class WorkoutModule {}
