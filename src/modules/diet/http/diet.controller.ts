import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseInterceptors,
} from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { ActivateDietUseCase } from "src/modules/diet/application/use-cases/activate-diet.use-case"
import { CreateDietUseCase } from "src/modules/diet/application/use-cases/create-diet.use-case"
import { DeactivateDietsUseCase } from "src/modules/diet/application/use-cases/deactivate-diets.use-case"
import { DeleteDietUseCase } from "src/modules/diet/application/use-cases/delete-diet.use-case"
import { GetActiveDietsUseCase } from "src/modules/diet/application/use-cases/get-active-diets.use-case"
import { GetDietUseCase } from "src/modules/diet/application/use-cases/get-diet.use-case"
import { GetDietMealsUseCase } from "src/modules/diet/application/use-cases/get-diet-meals.use-case"
import { GetDietsUseCase } from "src/modules/diet/application/use-cases/get-diets.use-case"
import { UpdateDietUseCase } from "src/modules/diet/application/use-cases/update-diet.use-case"
import { ActivateDietRequestParamDto } from "src/modules/diet/http/dtos/activate-diet.dto"
import { CreateDietRequestDto, CreateDietResponseDto } from "src/modules/diet/http/dtos/create-diet.dto"
import { DeleteDietRequestQueryDto } from "src/modules/diet/http/dtos/delete-diet.dto"
import { GetDietRequestParamDto, GetDietResponseDto } from "src/modules/diet/http/dtos/get-diet.dto"
import { GetDietMealsRequestParamDto, GetDietMealsResponseDto } from "src/modules/diet/http/dtos/get-diet-meals.dto"
import { GetDietsRequestQueryDto, GetDietsResponseDto } from "src/modules/diet/http/dtos/get-diets.dto"
import {
  UpdateDietRequestDto,
  UpdateDietRequestParamDto,
  UpdateDietResponseDto,
} from "src/modules/diet/http/dtos/update-diet.dto"
import { RequestContextService } from "src/shared/context/request-context.service"
import { MealPresenter } from "../meal/http/presenters/meal.presenter"
import { GetActiveDietsResponseDto } from "./dtos/get-active-diet.dto"
import { DietPresenter } from "./presenters/diet.presenter"

@Controller()
export class DietController {
  constructor(
    private readonly getDietsUseCase: GetDietsUseCase,
    private readonly getActiveDietsUseCase: GetActiveDietsUseCase,
    private readonly createDietUseCase: CreateDietUseCase,
    private readonly deleteDietUseCase: DeleteDietUseCase,
    private readonly deactivateDietsUseCase: DeactivateDietsUseCase,
    private readonly getDietUseCase: GetDietUseCase,
    private readonly getDietMealsUseCase: GetDietMealsUseCase,
    private readonly updateDietUseCase: UpdateDietUseCase,
    private readonly activateDietUseCase: ActivateDietUseCase,
    private readonly requestContext: RequestContextService,
  ) {}

  @ApiCreatedResponse({ type: CreateDietResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @ApiErrorResponses({
    400: ["EMPTY_MEAL", "HTTP_ERROR", "INVALID_MEAL_RECIPE", "UPLOADED_IMAGE_NOT_OWNED"],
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
  @Post("diets")
  async create(@Body() createDietDto: CreateDietRequestDto) {
    const createdDiet = await this.createDietUseCase.execute(createDietDto)
    return { diet: DietPresenter.toHttp(createdDiet) }
  }

  @ApiOkResponse({ type: GetDietsResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"] })
  @Get("diets/me")
  async getAll(@Query() getDietsDto: GetDietsRequestQueryDto) {
    const { items, pagination } = await this.getDietsUseCase.execute(getDietsDto)
    return { diets: items.map(DietPresenter.toHttp), pagination }
  }

  @ApiOkResponse({ type: GetActiveDietsResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses()
  @Get("diets/me/active")
  async getActive() {
    const activeDiets = await this.getActiveDietsUseCase.execute()
    return { diets: activeDiets.map(DietPresenter.toHttp) }
  }

  @ApiOkResponse({ type: GetDietResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 404: ["DIET_NOT_FOUND"] })
  @Get("diets/me/:dietId")
  async getOne(@Param() getDietDto: GetDietRequestParamDto) {
    const diet = await this.getDietUseCase.execute(getDietDto)
    return { diet: DietPresenter.toHttp(diet) }
  }

  @ApiOkResponse({ type: GetDietMealsResponseDto })
  @HttpCode(HttpStatus.OK)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"], 404: ["DIET_NOT_FOUND"] })
  @Get("diets/me/:dietId/meals")
  async getMeals(@Param() getDietMealsDto: GetDietMealsRequestParamDto) {
    const meals = await this.getDietMealsUseCase.execute(getDietMealsDto)
    const unitSystem = this.requestContext.getUnitSystem()

    return { unitSystem, meals: meals.map(meal => MealPresenter.toHttp(meal, unitSystem)) }
  }

  @ApiOkResponse({ type: UpdateDietResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses({
    400: ["EMPTY_MEAL", "HTTP_ERROR", "INVALID_MEAL_RECIPE", "UPLOADED_IMAGE_NOT_OWNED"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["DIET_NOT_FOUND", "FOOD_NOT_FOUND", "RECIPE_NOT_FOUND"],
    409: [
      "DUPLICATED_FOOD_INTO_MEAL",
      "DUPLICATED_FOOD_INTO_RECIPE",
      "DUPLICATED_MEAL_NAME",
      "DUPLICATED_RECIPE_INTO_MEAL",
      "MEAL_TIME_CONFLICT",
    ],
  })
  @Put("diets/me/:dietId")
  async update(@Param() updateDietParamDto: UpdateDietRequestParamDto, @Body() updateDietDto: UpdateDietRequestDto) {
    const updatedDiet = await this.updateDietUseCase.execute({
      dietId: updateDietParamDto.dietId,
      name: updateDietDto.name,
      meals: updateDietDto.meals,
    })
    return { diet: DietPresenter.toHttp(updatedDiet) }
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 404: ["DIET_NOT_FOUND"] })
  @Patch("diets/me/:dietId/activate")
  async activate(@Param() activateDietDto: ActivateDietRequestParamDto) {
    await this.activateDietUseCase.execute(activateDietDto)
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 404: ["DIET_NOT_FOUND"] })
  @Delete("diets/me")
  async delete(@Query() deleteDietDto: DeleteDietRequestQueryDto) {
    await this.deleteDietUseCase.execute(deleteDietDto)
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({ 404: ["ACTIVE_DIET_NOT_FOUND"] })
  @Patch("diets/me/active")
  async deactivate() {
    await this.deactivateDietsUseCase.execute()
  }
}
