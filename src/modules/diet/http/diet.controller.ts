import { Body, Controller, Delete, Get, Patch, Post, Query } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { CreateDietUseCase } from "src/modules/diet/application/use-cases/create-diet.use-case"
import { DeactiveDietUseCase } from "src/modules/diet/application/use-cases/deactive-diet.use-case"
import { DeleteDietUseCase } from "src/modules/diet/application/use-cases/delete-diet.use-case"
import { GetDietsUseCase } from "src/modules/diet/application/use-cases/get-diets.use-case"
import { CreateDietRequestDto, CreateDietResponseDto } from "src/modules/diet/http/dtos/create-diet.dto"
import { DeleteDietRequestDto, DeleteDietResponseDto } from "src/modules/diet/http/dtos/delete-diet.dto"
import { GetDietsQueryDto, GetDietsResponseDto } from "src/modules/diet/http/dtos/get-diets.dto"
import { DeactiveDietResponseDto } from "./dtos/deactive-diet.dto"

@Controller()
export class DietController {
  constructor(
    private readonly getDietsUseCase: GetDietsUseCase,
    private readonly createDietUseCase: CreateDietUseCase,
    private readonly deleteDietUseCase: DeleteDietUseCase,
    private readonly deactiveDietUseCase: DeactiveDietUseCase,
  ) {}

  @ApiOkResponse({ type: GetDietsResponseDto })
  @Get("me/diets")
  getDiets(@Query() getDietsRequestDto: GetDietsQueryDto) {
    return this.getDietsUseCase.execute({
      isActive: getDietsRequestDto.isActive,
    })
  }

  @ApiCreatedResponse({ type: CreateDietResponseDto })
  @Post("diets")
  createDiet(@Body() createDietRequestDto: CreateDietRequestDto) {
    return this.createDietUseCase.execute({
      name: createDietRequestDto.name,
      goal: createDietRequestDto.goal,
      meals: createDietRequestDto.meals,
    })
  }

  @ApiOkResponse({ type: DeleteDietResponseDto })
  @Delete("me/diets")
  deleteDiet(@Query() deleteDietRequestDto: DeleteDietRequestDto) {
    return this.deleteDietUseCase.execute({
      dietId: deleteDietRequestDto.dietId,
    })
  }

  @ApiCreatedResponse({ type: DeactiveDietResponseDto })
  @Patch("me/diets")
  deactiveDiet() {
    return this.deactiveDietUseCase.execute()
  }
}
