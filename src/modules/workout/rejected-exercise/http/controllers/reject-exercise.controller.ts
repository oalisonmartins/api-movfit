import { Body, Controller, Param, Put } from "@nestjs/common"
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RejectExerciseUseCase } from "../../application/use-cases/reject-exercise.use-case"
import { REJECT_EXERCISE_API_ERRORS, REJECT_EXERCISE_API_OPERATION } from "../constants/reject-exercise.constant"
import {
  RejectExerciseRequestDto,
  RejectExerciseResponseDto,
  RejectedExerciseParamsDto,
} from "../dtos/reject-exercise.dto"
import { RejectedExercisePresenter } from "../presenters/rejected-exercise.presenter"

@Controller("/workouts/me")
export class RejectExerciseController {
  constructor(private readonly rejectExerciseUseCase: RejectExerciseUseCase) {}

  @ApiErrorResponses(REJECT_EXERCISE_API_ERRORS)
  @ApiOperation(REJECT_EXERCISE_API_OPERATION)
  @ApiOkResponse({ type: RejectExerciseResponseDto })
  @Throttle({ heavy: { ttl: 60000, limit: 60 } })
  @Put("/rejected-exercises/:exerciseId")
  async handle(@Param() params: RejectedExerciseParamsDto, @Body() body: RejectExerciseRequestDto) {
    const { rejectedExercise } = await this.rejectExerciseUseCase.execute({
      exerciseId: params.exerciseId,
      name: body.name,
    })

    return RejectedExercisePresenter.toHttp({ rejectedExercise })
  }
}
