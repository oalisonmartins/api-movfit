import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { UploadModule } from "src/modules/upload/upload.module"
import { WorkoutPreferenceModule } from "src/modules/workout/workout-preference/workout-preference.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutModule } from "../workout.module"
import { ActivateWorkoutPlanUseCase } from "./application/use-cases/activate-workout-plan.use-case"
import { CreateWorkoutPlanUseCase } from "./application/use-cases/create-workout-plan.use-case"
import { GetActiveWorkoutPlansUseCase } from "./application/use-cases/get-active-workout-plans.use-case"
import { GetWorkoutPlanUseCase } from "./application/use-cases/get-workout-plan.use-case"
import { GetWorkoutPlanDaysUseCase } from "./application/use-cases/get-workout-plan-days.use-case"
import { GetWorkoutPlanStreakUseCase } from "./application/use-cases/get-workout-plan-streak.use-case"
import { GetWorkoutPlansUseCase } from "./application/use-cases/get-workout-plans.use-case"
import { UpdateWorkoutPlanUseCase } from "./application/use-cases/update-workout-plan.use-case"
import { WorkoutPlanController } from "./http/workout-plan.controller"

@Module({
  imports: [WorkoutModule, WorkoutPreferenceModule, DatabaseModule, ProfileModule, UploadModule],
  controllers: [WorkoutPlanController],
  providers: [
    CreateWorkoutPlanUseCase,
    UpdateWorkoutPlanUseCase,
    GetActiveWorkoutPlansUseCase,
    GetWorkoutPlansUseCase,
    GetWorkoutPlanDaysUseCase,
    GetWorkoutPlanUseCase,
    ActivateWorkoutPlanUseCase,
    GetWorkoutPlanStreakUseCase,
    RequestContextService,
  ],
})
export class WorkoutPlanModule {}
