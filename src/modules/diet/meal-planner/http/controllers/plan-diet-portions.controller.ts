import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { PlanDietPortionsUseCase } from "../../application/use-cases/plan-diet-portions.use-case"
import { PLAN_DIET_PORTIONS_ERRORS } from "../constants/plan-diet-portions.constant"
import { PlanDietPortionsRequestDto, PlanDietPortionsResponseDto } from "../dtos/plan-diet-portions.dto"
import { DietPortionsPresenter } from "../presenters/diet-portions.presenter"

@ApiTags("Meal-Planner")
@Controller("/diets")
export class PlanDietPortionsController {
  constructor(private readonly planDietPortionsUseCase: PlanDietPortionsUseCase) {}

  @ApiErrorResponses(PLAN_DIET_PORTIONS_ERRORS)
  @ApiOkResponse({ type: PlanDietPortionsResponseDto })
  @HttpCode(HttpStatus.OK)
  @Post("/me/portions")
  async handle(@Body() body: PlanDietPortionsRequestDto) {
    const dietPlan = await this.planDietPortionsUseCase.execute(body)
    return DietPortionsPresenter.toHttp(dietPlan)
  }
}
