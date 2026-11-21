import { Module } from "@nestjs/common"
import { ProfileModule } from "src/modules/profile/profile.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutModule } from "../workout.module"
import { CompleteWorkoutSessionUseCase } from "./application/use-cases/complete-workout-session.use-case"
import { WorkoutSessionController } from "./http/workout-session.controller"

@Module({
  imports: [WorkoutModule, ProfileModule],
  controllers: [WorkoutSessionController],
  providers: [CompleteWorkoutSessionUseCase, RequestContextService],
})
export class WorkoutSessionModule {}
