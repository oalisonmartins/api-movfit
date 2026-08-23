import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post, Query } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { CurrentUser } from "src/common/decorators/current-user.decorator"
import type { AuthenticatedUser } from "src/modules/auth/types/authenticated-user.type"
import { CreateDietUsecase } from "src/modules/diet/application/use-cases/create-diet.use-case"
import { DeactiveDietUsecase } from "src/modules/diet/application/use-cases/deactive-diet.use-case"
import { DeleteDietUsecase } from "src/modules/diet/application/use-cases/delete-diet.use-case"
import { GetDietsUsecase } from "src/modules/diet/application/use-cases/get-diets.use-case"
import { CreateDietRequestDto, CreateDietResponseDto } from "src/modules/diet/http/dtos/create-diet.dto"
import { DeleteDietRequestDto, DeleteDietResponseDto } from "src/modules/diet/http/dtos/delete-diet.dto"
import { GetDietsQueryDto, GetDietsResponseDto } from "src/modules/diet/http/dtos/get-diets.dto"

@Controller()
export class DietController {
  constructor(
    private readonly getDietsUsecase: GetDietsUsecase,
    private readonly createDietUsecase: CreateDietUsecase,
    private readonly deleteDietUsecase: DeleteDietUsecase,
    private readonly deactiveDietUsecase: DeactiveDietUsecase,
  ) {}

  @ApiOkResponse({ type: GetDietsResponseDto })
  @Get("me/diets")
  getDiets(@CurrentUser() user: AuthenticatedUser, @Query() query: GetDietsQueryDto) {
    return this.getDietsUsecase.execute(user.id, query.isActive)
  }

  @ApiCreatedResponse({ type: CreateDietResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Post("diets")
  createDiet(@Body() body: CreateDietRequestDto) {
    return this.createDietUsecase.execute({
      goal: body.goal,
      meals: body.meals,
    })
  }

  @ApiOkResponse({ type: DeleteDietResponseDto })
  @HttpCode(HttpStatus.OK)
  @Delete("me/diets")
  deleteDiet(@Query() deleteDietRequestDto: DeleteDietRequestDto) {
    return this.deleteDietUsecase.execute(deleteDietRequestDto.dietId)
  }

  @Patch("me/diets")
  deactiveDiet(@CurrentUser() user: AuthenticatedUser) {
    return this.deactiveDietUsecase.execute(user.id)
  }
}
