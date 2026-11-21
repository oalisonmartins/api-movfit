import { Module } from "@nestjs/common"
import { GetWorkoutPreferenceUseCase } from "src/modules/workout/workout-preference/application/use-cases/get-workout-preference.use-case"
import { WorkoutPreferenceController } from "src/modules/workout/workout-preference/http/workout-preference.controller"
import { RequestContextService } from "src/shared/context/request-context.service"

import { WorkoutModule } from "../workout.module"
import { CreateWorkoutPreferenceUseCase } from "./application/use-cases/create-workout-preference.use-case"
import { UpdateWorkoutPreferenceUseCase } from "./application/use-cases/update-workout-preference.use-case"

@Module({
  imports: [WorkoutModule],
  controllers: [WorkoutPreferenceController],
  providers: [
    CreateWorkoutPreferenceUseCase,
    GetWorkoutPreferenceUseCase,
    UpdateWorkoutPreferenceUseCase,
    RequestContextService,
  ],
})
export class WorkoutPreferenceModule {}
