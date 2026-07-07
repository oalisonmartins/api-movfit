import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post, Query } from "@nestjs/common";
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { CurrentUser } from "src/common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "src/modules/auth/types/authenticated-user.type";
import { CreateDietUsecase } from "src/modules/diet/application/usecases/create-diet.usecase";
import { DeactiveDietUsecase } from "src/modules/diet/application/usecases/deactive-diet.usecase";
import { DeleteDietUsecase } from "src/modules/diet/application/usecases/delete-diet.usecase";
import { GetDietsUsecase } from "src/modules/diet/application/usecases/get-diets.usecase";
import { GetMacrosUsecase } from "src/modules/diet/application/usecases/get-macros.usecase";
import { CreateDietRequestDTO, CreateDietResponseDTO } from "src/modules/diet/http/dtos/create-diet.dto";
import { DeleteDietDTO } from "src/modules/diet/http/dtos/delete-diet.dto";
import { GetDietsQueryDTO, GetDietsResponseDTO } from "src/modules/diet/http/dtos/get-diets.dto";

@Controller("diets")
export class DietController {
  constructor(
    private readonly getDietsUsecase: GetDietsUsecase,
    private readonly createDietUsecase: CreateDietUsecase,
    private readonly deleteDietUsecase: DeleteDietUsecase,
    private readonly getMacrosUsecase: GetMacrosUsecase,
    private readonly deactiveDietUsecase: DeactiveDietUsecase
  ) {}

  @ApiOkResponse({ type: GetDietsResponseDTO })
  @Get()
  getDiets(@CurrentUser() user: AuthenticatedUser, @Query() query: GetDietsQueryDTO) {
    return this.getDietsUsecase.execute(user.id, query.isActive);
  }

  @ApiCreatedResponse({ type: CreateDietResponseDTO })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  createDiet(@Body() body: CreateDietRequestDTO) {
    return this.createDietUsecase.execute({
      goal: body.goal,
      meals: body.meals,
    });
  }

  @ApiOkResponse({ type: DeleteDietDTO })
  @HttpCode(HttpStatus.OK)
  @Delete()
  deleteDiet(@CurrentUser() user: AuthenticatedUser, @Query() query: DeleteDietDTO) {
    return this.deleteDietUsecase.execute({
      dietId: query.dietId,
      userId: user.id,
    });
  }

  @Patch()
  deactiveDiet(@CurrentUser() user: AuthenticatedUser) {
    return this.deactiveDietUsecase.execute(user.id);
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Get("macros")
  getMacros() {
    return this.getMacrosUsecase.execute();
  }
}
