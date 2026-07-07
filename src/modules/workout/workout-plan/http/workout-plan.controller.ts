import { Body, Controller, Get, Post } from "@nestjs/common";
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { CreateWorkoutPlanUsecase } from "src/modules/workout/workout-plan/application/usecases/create-workout-plan.usecase";
import { GetActiveWorkoutPlanUsecase } from "src/modules/workout/workout-plan/application/usecases/get-active-workout-plan.usecase";
import {
  CreateWorkoutPlanRequestDto,
  CreateWorkoutPlanResponseDto,
} from "src/modules/workout/workout-plan/http/dtos/create-workout-plan.dto";

import { GetActiveWorkoutPlanResponseDto } from "./dtos/get-active-workout-plan.dto";

@Controller("workouts/plans")
export class WorkoutPlanController {
  constructor(
    private readonly createWorkoutPlanUsecase: CreateWorkoutPlanUsecase,
    private readonly getActiveWorkoutPlanUsecase: GetActiveWorkoutPlanUsecase
  ) {}

  @ApiCreatedResponse({ type: CreateWorkoutPlanResponseDto })
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Post()
  createWorkoutPlan(@Body() createWorkoutPlanDto: CreateWorkoutPlanRequestDto) {
    return this.createWorkoutPlanUsecase.execute(createWorkoutPlanDto);
  }

  @ApiOkResponse({ type: GetActiveWorkoutPlanResponseDto })
  @Get("active")
  getActiveWorkoutPlan() {
    return this.getActiveWorkoutPlanUsecase.execute();
  }
}
