import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { CreateWorkoutSetTypeUseCase } from "../application/use-cases/create-workout-set-type.use-case"
import { DeleteWorkoutSetTypeUseCase } from "../application/use-cases/delete-workout-set-type.use-case"
import { GetWorkoutSetTypesUseCase } from "../application/use-cases/get-workout-set-types.use-case"
import { CreateWorkoutSetTypeRequestDto, CreateWorkoutSetTypeResponseDto } from "./dtos/create-workout-set-type.dto"
import { DeleteWorkoutSetTypeRequestParamsDto } from "./dtos/delete-workout-set-type.dto"
import { GetWorkoutSetTypesResponseDto } from "./dtos/get-workout-set-types.dto"
import { WorkoutSetTypePresenter } from "./presenters/workout-set-type.presenter"

@Controller()
export class WorkoutSetTypeController {
  constructor(
    private readonly getWorkoutSetTypesUseCase: GetWorkoutSetTypesUseCase,
    private readonly createWorkoutSetTypeUseCase: CreateWorkoutSetTypeUseCase,
    private readonly deleteWorkoutSetTypeUseCase: DeleteWorkoutSetTypeUseCase,
  ) {}

  @ApiOkResponse({ type: GetWorkoutSetTypesResponseDto })
  @ApiErrorResponses()
  @Get("workouts/set-types")
  async getWorkoutSetTypes(): Promise<GetWorkoutSetTypesResponseDto> {
    const { workoutSetTypes } = await this.getWorkoutSetTypesUseCase.execute()

    return {
      workoutSetTypes: workoutSetTypes.map(workoutSetType => WorkoutSetTypePresenter.toHttp({ workoutSetType })),
    }
  }

  @ApiCreatedResponse({ type: CreateWorkoutSetTypeResponseDto })
  @Throttle({ heavy: { ttl: 60000, limit: 20 } })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 409: ["WORKOUT_SET_TYPE_ALREADY_EXISTS"] })
  @Post("workouts/set-types")
  async createWorkoutSetType(
    @Body() createWorkoutSetTypeDto: CreateWorkoutSetTypeRequestDto,
  ): Promise<CreateWorkoutSetTypeResponseDto> {
    const { workoutSetType } = await this.createWorkoutSetTypeUseCase.execute({
      name: createWorkoutSetTypeDto.name,
      isWorkingSet: createWorkoutSetTypeDto.isWorkingSet,
    })

    return { workoutSetType: WorkoutSetTypePresenter.toHttp({ workoutSetType }) }
  }

  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 404: ["SYSTEM_WORKOUT_SET_TYPE_NOT_FOUND", "WORKOUT_SET_TYPE_NOT_FOUND"] })
  @Delete("workouts/set-types/:id")
  async deleteWorkoutSetType(@Param() params: DeleteWorkoutSetTypeRequestParamsDto): Promise<void> {
    await this.deleteWorkoutSetTypeUseCase.execute({ workoutSetTypeId: params.id })
  }
}
