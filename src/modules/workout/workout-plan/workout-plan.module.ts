import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { WorkoutPreferenceModule } from "src/modules/workout/workout-preference/workout-preference.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutModule } from "../workout.module"
import { CreateWorkoutPlanUseCase } from "./application/use-cases/create-workout-plan.use-case"
import { GetActiveWorkoutPlanUseCase } from "./application/use-cases/get-active-workout-plan.use-case"
import { UpdateWorkoutPlanUseCase } from "./application/use-cases/update-workout-plan.use-case"
import { WorkoutPlanController } from "./http/workout-plan.controller"

@Module({
  imports: [WorkoutModule, WorkoutPreferenceModule, DatabaseModule, ProfileModule],
  controllers: [WorkoutPlanController],
  providers: [CreateWorkoutPlanUseCase, UpdateWorkoutPlanUseCase, GetActiveWorkoutPlanUseCase, RequestContextService],
})
export class WorkoutPlanModule {}
