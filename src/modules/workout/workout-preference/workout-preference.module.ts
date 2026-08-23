import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { GetWorkoutPreferenceUseCase } from "src/modules/workout/workout-preference/application/use-cases/get-workout-preference.use-case"
import { WorkoutPreferenceController } from "src/modules/workout/workout-preference/http/workout-preference.controller"

import { WorkoutModule } from "../workout.module"
import { CreateWorkoutPreferenceUseCase } from "./application/use-cases/create-workout-preference.use-case"

@Module({
  imports: [WorkoutModule],
  controllers: [WorkoutPreferenceController],
  providers: [CreateWorkoutPreferenceUseCase, GetWorkoutPreferenceUseCase, RequestContextService],
})
export class WorkoutPreferenceModule {}
