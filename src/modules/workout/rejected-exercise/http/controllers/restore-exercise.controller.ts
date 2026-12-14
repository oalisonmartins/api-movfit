import { Controller, Delete, HttpCode, HttpStatus, Param } from "@nestjs/common"
import { ApiNoContentResponse, ApiOperation } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RestoreExerciseUseCase } from "../../application/use-cases/restore-exercise.use-case"
import { RESTORE_EXERCISE_API_OPERATION, RESTORE_EXERCISE_ERRORS } from "../constants/restore-exercise.constant"
import { RejectedExerciseParamsDto } from "../dtos/reject-exercise.dto"

@Controller("/workouts/me")
export class RestoreExerciseController {
  constructor(private readonly restoreExerciseUseCase: RestoreExerciseUseCase) {}

  @ApiErrorResponses(RESTORE_EXERCISE_ERRORS)
  @ApiOperation(RESTORE_EXERCISE_API_OPERATION)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("/rejected-exercises/:exerciseId")
  async handle(@Param() params: RejectedExerciseParamsDto) {
    await this.restoreExerciseUseCase.execute(params)
  }
}
