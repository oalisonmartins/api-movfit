import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { PlanDietPortionsUseCase } from "../application/use-cases/plan-diet-portions.use-case"
import { PlanDietPortionsRequestDto, PlanDietPortionsResponseDto } from "./dtos/plan-diet-portions.dto"
import { DietPortionPlanPresenter } from "./presenters/diet-portion-plan.presenter"

@Controller()
export class MealPlannerController {
  constructor(private readonly planDietPortionsUseCase: PlanDietPortionsUseCase) {}

  @ApiOkResponse({ type: PlanDietPortionsResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses({
    400: ["HTTP_ERROR", "INVALID_MEAL_RECIPE"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["FOOD_NOT_FOUND", "RECIPE_NOT_FOUND"],
    409: [
      "DUPLICATED_FOOD_INTO_MEAL",
      "DUPLICATED_FOOD_INTO_RECIPE",
      "DUPLICATED_MEAL_NAME",
      "DUPLICATED_RECIPE_INTO_MEAL",
      "MEAL_TIME_CONFLICT",
    ],
  })
  @Post("diets/portions")
  async plan(@Body() planDietPortionsDto: PlanDietPortionsRequestDto) {
    const plan = await this.planDietPortionsUseCase.execute(planDietPortionsDto)

    return DietPortionPlanPresenter.toHttp(plan)
  }
}
