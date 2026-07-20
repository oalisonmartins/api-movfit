import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { GetWorkoutPreferenceUseCase } from "src/modules/workout/workout-preference/application/usecases/get-workout-preference.usecase"
import { WorkoutPreferenceController } from "src/modules/workout/workout-preference/http/workout-preference.controller"

import { WorkoutModule } from "../workout.module"
import { CreateWorkoutPreferenceUseCase } from "./application/usecases/create-workout-preference.usecase"

@Module({
  imports: [WorkoutModule],
  controllers: [WorkoutPreferenceController],
  providers: [CreateWorkoutPreferenceUseCase, GetWorkoutPreferenceUseCase, RequestContextService],
})
export class WorkoutPreferenceModule {}
