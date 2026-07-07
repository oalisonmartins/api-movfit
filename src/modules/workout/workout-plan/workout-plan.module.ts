import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { WorkoutPreferenceModule } from "src/modules/workout/workout-preference/workout-preference.module";

import { WorkoutModule } from "../workout.module";
import { CreateWorkoutPlanUsecase } from "./application/usecases/create-workout-plan.usecase";
import { GetActiveWorkoutPlanUsecase } from "./application/usecases/get-active-workout-plan.usecase";
import { WorkoutPlanController } from "./http/workout-plan.controller";

@Module({
  imports: [WorkoutModule, WorkoutPreferenceModule, DatabaseModule],
  controllers: [WorkoutPlanController],
  providers: [CreateWorkoutPlanUsecase, GetActiveWorkoutPlanUsecase, RequestContextService],
})
export class WorkoutPlanModule {}
