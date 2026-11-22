import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { PlanDietPortionsUseCase } from "../application/use-cases/plan-diet-portions.use-case"
import { PlanDietPortionsRequestDto, PlanDietPortionsResponseDto } from "./dtos/plan-diet-portions.dto"
import { DietPortionPlanPresenter } from "./presenters/diet-portion-plan.presenter"

@Controller()
export class MealPlannerController {
  constructor(private readonly planDietPortionsUseCase: PlanDietPortionsUseCase) {}

  @ApiOkResponse({ type: PlanDietPortionsResponseDto })
  @HttpCode(HttpStatus.OK)
  @Post("diets/portions")
  async plan(@Body() planDietPortionsDto: PlanDietPortionsRequestDto) {
    const plan = await this.planDietPortionsUseCase.execute(planDietPortionsDto)

    return DietPortionPlanPresenter.toHttp(plan)
  }
}
