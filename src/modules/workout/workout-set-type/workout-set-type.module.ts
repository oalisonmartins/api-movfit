import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutModule } from "../workout.module"
import { CreateWorkoutSetTypeUseCase } from "./application/use-cases/create-workout-set-type.use-case"
import { DeleteWorkoutSetTypeUseCase } from "./application/use-cases/delete-workout-set-type.use-case"
import { GetWorkoutSetTypesUseCase } from "./application/use-cases/get-workout-set-types.use-case"
import { WorkoutSetTypeController } from "./http/workout-set-type.controller"

@Module({
  imports: [WorkoutModule, DatabaseModule],
  controllers: [WorkoutSetTypeController],
  providers: [
    GetWorkoutSetTypesUseCase,
    CreateWorkoutSetTypeUseCase,
    DeleteWorkoutSetTypeUseCase,
    RequestContextService,
  ],
})
export class WorkoutSetTypeModule {}
