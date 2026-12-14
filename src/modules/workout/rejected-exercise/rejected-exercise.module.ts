import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutModule } from "../workout.module"
import { GetRejectedExercisesUseCase } from "./application/use-cases/get-rejected-exercises.use-case"
import { RejectExerciseUseCase } from "./application/use-cases/reject-exercise.use-case"
import { RestoreExerciseUseCase } from "./application/use-cases/restore-exercise.use-case"
import { GetRejectedExercisesController } from "./http/controllers/get-rejected-exercises.controller"
import { RejectExerciseController } from "./http/controllers/reject-exercise.controller"
import { RestoreExerciseController } from "./http/controllers/restore-exercise.controller"

@Module({
  imports: [WorkoutModule, DatabaseModule],
  controllers: [GetRejectedExercisesController, RejectExerciseController, RestoreExerciseController],
  providers: [GetRejectedExercisesUseCase, RejectExerciseUseCase, RestoreExerciseUseCase, RequestContextService],
})
export class RejectedExerciseModule {}
