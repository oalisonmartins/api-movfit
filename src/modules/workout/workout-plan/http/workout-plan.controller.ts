import {
  Body,
  Controller,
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
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireTimezoneInterceptor } from "src/http/interceptors/require-timezone.interceptor"
import { CreateWorkoutPlanUseCase } from "src/modules/workout/workout-plan/application/use-cases/create-workout-plan.use-case"
import {
  CreateWorkoutPlanRequestDto,
  CreateWorkoutPlanResponseDto,
} from "src/modules/workout/workout-plan/http/dtos/create-workout-plan.dto"
import { ActivateWorkoutPlanUseCase } from "../application/use-cases/activate-workout-plan.use-case"
import { GetActiveWorkoutPlansUseCase } from "../application/use-cases/get-active-workout-plans.use-case"
import { GetWorkoutPlanUseCase } from "../application/use-cases/get-workout-plan.use-case"
import { GetWorkoutPlanDaysUseCase } from "../application/use-cases/get-workout-plan-days.use-case"
import { GetWorkoutPlanStreakUseCase } from "../application/use-cases/get-workout-plan-streak.use-case"
import { GetWorkoutPlansUseCase } from "../application/use-cases/get-workout-plans.use-case"
import { UpdateWorkoutPlanUseCase } from "../application/use-cases/update-workout-plan.use-case"
import { ActivateWorkoutPlanRequestParamDto } from "./dtos/activate-workout-plan.dto"
import { GetActiveWorkoutPlansResponseDto } from "./dtos/get-active-workout-plan.dto"
import { GetWorkoutPlanRequestParamDto, GetWorkoutPlanResponseDto } from "./dtos/get-workout-plan.dto"
import { GetWorkoutPlanDaysRequestParamDto, GetWorkoutPlanDaysResponseDto } from "./dtos/get-workout-plan-days.dto"
import {
  GetWorkoutPlanStreakRequestParamDto,
  GetWorkoutPlanStreakRequestQueryDto,
  GetWorkoutPlanStreakResponseDto,
} from "./dtos/get-workout-plan-streak.dto"
import { GetWorkoutPlansResponseDto } from "./dtos/get-workout-plans.dto"
import {
  UpdateWorkoutPlanRequestDto,
  UpdateWorkoutPlanRequestParamDto,
  UpdateWorkoutPlanResponseDto,
} from "./dtos/update-workout-plan.dto"
import { WorkoutDayPresenter } from "./presenters/workout-day.presenter"
import { WorkoutPlanPresenter } from "./presenters/workout-plan.presenter"
import { WorkoutPlanStreakPresenter } from "./presenters/workout-plan-streak.presenter"

@Controller()
export class WorkoutPlanController {
  constructor(
    private readonly createWorkoutPlanUseCase: CreateWorkoutPlanUseCase,
    private readonly updateWorkoutPlanUseCase: UpdateWorkoutPlanUseCase,
    private readonly getActiveWorkoutPlansUseCase: GetActiveWorkoutPlansUseCase,
    private readonly getWorkoutPlansUseCase: GetWorkoutPlansUseCase,
    private readonly getWorkoutPlanDaysUseCase: GetWorkoutPlanDaysUseCase,
    private readonly getWorkoutPlanUseCase: GetWorkoutPlanUseCase,
    private readonly activateWorkoutPlanUseCase: ActivateWorkoutPlanUseCase,
    private readonly getWorkoutPlanStreakUseCase: GetWorkoutPlanStreakUseCase,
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
  @Put("workouts/plans/me/:workoutPlanId")
  async update(
    @Param() updateWorkoutPlanParamDto: UpdateWorkoutPlanRequestParamDto,
    @Body() updateWorkoutPlanDto: UpdateWorkoutPlanRequestDto,
  ) {
    const updatedWorkoutPlan = await this.updateWorkoutPlanUseCase.execute({
      workoutPlanId: updateWorkoutPlanParamDto.workoutPlanId,
      name: updateWorkoutPlanDto.name,
      workoutDays: updateWorkoutPlanDto.workoutDays,
    })
    return { workoutPlan: WorkoutPlanPresenter.toHttp(updatedWorkoutPlan) }
  }

  @ApiOkResponse({ type: GetActiveWorkoutPlansResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("workouts/plans/me/active")
  async getActive() {
    const activeWorkoutPlans = await this.getActiveWorkoutPlansUseCase.execute()
    return { workoutPlans: activeWorkoutPlans.map(WorkoutPlanPresenter.toHttp) }
  }

  @ApiOkResponse({ type: GetWorkoutPlansResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("workouts/plans/me")
  async getAll() {
    const workoutPlans = await this.getWorkoutPlansUseCase.execute()
    return { workoutPlans: workoutPlans.map(WorkoutPlanPresenter.toHttp) }
  }

  @ApiOkResponse({ type: GetWorkoutPlanResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("workouts/plans/me/:workoutPlanId")
  async getOne(@Param() getWorkoutPlanDto: GetWorkoutPlanRequestParamDto) {
    const workoutPlan = await this.getWorkoutPlanUseCase.execute(getWorkoutPlanDto)
    return { workoutPlan: WorkoutPlanPresenter.toHttp(workoutPlan) }
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch("workouts/plans/me/:workoutPlanId/activate")
  async activate(@Param() activateWorkoutPlanDto: ActivateWorkoutPlanRequestParamDto) {
    await this.activateWorkoutPlanUseCase.execute(activateWorkoutPlanDto)
  }

  @ApiOkResponse({ type: GetWorkoutPlanDaysResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("workouts/plans/me/:workoutPlanId/days")
  async getDays(@Param() getWorkoutPlanDaysDto: GetWorkoutPlanDaysRequestParamDto) {
    const workoutDays = await this.getWorkoutPlanDaysUseCase.execute(getWorkoutPlanDaysDto)
    return { workoutDays: workoutDays.map(WorkoutDayPresenter.toHttp) }
  }

  @RequireTimezone()
  @UseInterceptors(RequireTimezoneInterceptor)
  @ApiOkResponse({ type: GetWorkoutPlanStreakResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("workouts/plans/me/:workoutPlanId/streak")
  async getStreak(
    @Param() getWorkoutPlanStreakParamDto: GetWorkoutPlanStreakRequestParamDto,
    @Query() getWorkoutPlanStreakQueryDto: GetWorkoutPlanStreakRequestQueryDto,
  ) {
    const streak = await this.getWorkoutPlanStreakUseCase.execute({
      workoutPlanId: getWorkoutPlanStreakParamDto.workoutPlanId,
      from: getWorkoutPlanStreakQueryDto.from,
      to: getWorkoutPlanStreakQueryDto.to,
    })
    return { streak: WorkoutPlanStreakPresenter.toHttp(streak) }
  }
}
