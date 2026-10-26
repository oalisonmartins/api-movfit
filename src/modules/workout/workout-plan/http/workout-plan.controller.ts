import { Body, Controller, Get, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { CreateWorkoutPlanUseCase } from "src/modules/workout/workout-plan/application/use-cases/create-workout-plan.use-case"
import { GetActiveWorkoutPlanUseCase } from "src/modules/workout/workout-plan/application/use-cases/get-active-workout-plan.use-case"
import {
  CreateWorkoutPlanRequestDto,
  CreateWorkoutPlanResponseDto,
} from "src/modules/workout/workout-plan/http/dtos/create-workout-plan.dto"

import { GetActiveWorkoutPlanResponseDto } from "./dtos/get-active-workout-plan.dto"

@Controller()
export class WorkoutPlanController {
  constructor(
    private readonly createWorkoutPlanUseCase: CreateWorkoutPlanUseCase,
    private readonly getActiveWorkoutPlanUseCase: GetActiveWorkoutPlanUseCase,
  ) {}

  @ApiCreatedResponse({ type: CreateWorkoutPlanResponseDto })
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Post("workouts/plans")
  createWorkoutPlan(@Body() createWorkoutPlanDto: CreateWorkoutPlanRequestDto) {
    return this.createWorkoutPlanUseCase.execute(createWorkoutPlanDto)
  }

  @ApiOkResponse({ type: GetActiveWorkoutPlanResponseDto })
  @Get("workouts/plans/me/active")
  getActiveWorkoutPlan() {
    return this.getActiveWorkoutPlanUseCase.execute()
  }
}
