import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { GetWorkoutPreferencesUsecase } from "src/modules/workout/workout-preference/application/usecases/get-workout-preferences.usecase"
import { WorkoutPreferenceController } from "src/modules/workout/workout-preference/http/workout-preference.controller"

import { WorkoutModule } from "../workout.module"
import { CreateWorkoutPreferencesUseCase } from "./application/usecases/create-workout-preferences.usecase"

@Module({
  imports: [WorkoutModule],
  controllers: [WorkoutPreferenceController],
  providers: [CreateWorkoutPreferencesUseCase, GetWorkoutPreferencesUsecase, RequestContextService],
})
export class WorkoutPreferenceModule {}
