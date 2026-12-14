import { Controller, Get, HttpCode, HttpStatus } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { GetRejectedExercisesUseCase } from "../../application/use-cases/get-rejected-exercises.use-case"
import { GetRejectedExercisesResponseDto } from "../dtos/get-rejected-exercises.dto"
import { RejectedExercisesPresenter } from "../presenters/rejected-exercises.presenter"

@Controller("/workouts/me")
export class GetRejectedExercisesController {
  constructor(private readonly getRejectedExercisesUseCase: GetRejectedExercisesUseCase) {}

  @ApiErrorResponses()
  @ApiOkResponse({ type: GetRejectedExercisesResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("/rejected-exercises")
  async handle() {
    const { rejectedExercises } = await this.getRejectedExercisesUseCase.execute()
    return RejectedExercisesPresenter.toHttp({ rejectedExercises })
  }
}
