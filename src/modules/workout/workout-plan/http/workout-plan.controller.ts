import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { CreateWorkoutPlanUseCase } from "src/modules/workout/workout-plan/application/use-cases/create-workout-plan.use-case"
import { GetActiveWorkoutPlanUseCase } from "src/modules/workout/workout-plan/application/use-cases/get-active-workout-plan.use-case"
import {
  CreateWorkoutPlanRequestDto,
  CreateWorkoutPlanResponseDto,
} from "src/modules/workout/workout-plan/http/dtos/create-workout-plan.dto"
import { UpdateWorkoutPlanUseCase } from "../application/use-cases/update-workout-plan.use-case"
import { GetActiveWorkoutPlanResponseDto } from "./dtos/get-active-workout-plan.dto"
import { UpdateWorkoutPlanRequestDto, UpdateWorkoutPlanResponseDto } from "./dtos/update-workout-plan.dto"
import { WorkoutPlanPresenter } from "./presenters/workout-plan.presenter"

@Controller()
export class WorkoutPlanController {
  constructor(
    private readonly createWorkoutPlanUseCase: CreateWorkoutPlanUseCase,
    private readonly updateWorkoutPlanUseCase: UpdateWorkoutPlanUseCase,
    private readonly getActiveWorkoutPlanUseCase: GetActiveWorkoutPlanUseCase,
  ) {}

  @ApiCreatedResponse({ type: CreateWorkoutPlanResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Post("workouts/plans")
  async create(@Body() createWorkoutPlanDto: CreateWorkoutPlanRequestDto) {
    const createdWorkoutPlan = await this.createWorkoutPlanUseCase.execute({
      name: createWorkoutPlanDto.name,
      workoutDays: createWorkoutPlanDto.workoutDays,
    })

    return { workoutPlan: WorkoutPlanPresenter.toHttp(createdWorkoutPlan) }
  }

  @ApiOkResponse({ type: UpdateWorkoutPlanResponseDto })
  @HttpCode(HttpStatus.OK)
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Put("workouts/plans/:id")
  async update(@Body() updateWorkoutPlanDto: UpdateWorkoutPlanRequestDto, @Param("id") workoutPlanId: string) {
    const updatedWorkoutPlan = await this.updateWorkoutPlanUseCase.execute({
      workoutPlanId,
      name: updateWorkoutPlanDto.name,
      workoutDays: updateWorkoutPlanDto.workoutDays,
    })

    return { workoutPlan: WorkoutPlanPresenter.toHttp(updatedWorkoutPlan) }
  }

  @ApiOkResponse({ type: GetActiveWorkoutPlanResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("workouts/plans/me/active")
  async getActive() {
    const activeWorkoutPlan = await this.getActiveWorkoutPlanUseCase.execute()

    if (activeWorkoutPlan === null) {
      return { workoutPlan: null }
    }

    return { workoutPlan: WorkoutPlanPresenter.toHttp(activeWorkoutPlan) }
  }
}
