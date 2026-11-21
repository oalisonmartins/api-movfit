import { Module } from "@nestjs/common"
import { ProfileModule } from "src/modules/profile/profile.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutModule } from "../workout.module"
import { CompleteWorkoutSessionUseCase } from "./application/use-cases/complete-workout-session.use-case"
import { GetWorkoutSessionUseCase } from "./application/use-cases/get-workout-session.use-case"
import { GetWorkoutSessionsUseCase } from "./application/use-cases/get-workout-sessions.use-case"
import { WorkoutSessionController } from "./http/workout-session.controller"

@Module({
  imports: [WorkoutModule, ProfileModule],
  controllers: [WorkoutSessionController],
  providers: [
    CompleteWorkoutSessionUseCase,
    GetWorkoutSessionsUseCase,
    GetWorkoutSessionUseCase,
    RequestContextService,
  ],
})
export class WorkoutSessionModule {}
