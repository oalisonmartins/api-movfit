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
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { CreateWorkoutPlanUseCase } from "src/modules/workout/workout-plan/application/use-cases/create-workout-plan.use-case"
import {
  CreateWorkoutPlanRequestDto,
  CreateWorkoutPlanResponseDto,
} from "src/modules/workout/workout-plan/http/dtos/create-workout-plan.dto"
import { RequestContextService } from "src/shared/context/request-context.service"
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
import { GetWorkoutPlansRequestQueryDto, GetWorkoutPlansResponseDto } from "./dtos/get-workout-plans.dto"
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
    private readonly requestContext: RequestContextService,
  ) {}

  @ApiCreatedResponse({ type: CreateWorkoutPlanResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses({
    400: [
      "DUPLICATED_WORKOUT_WEEK_DAY",
      "HTTP_ERROR",
      "INVALID_EXERCISE_IN_REST_DAY",
      "INVALID_EXERCISE_REPS_RANGE",
      "INVALID_WORKOUT_DAYS_QUANTITY",
      "INVALID_WORKOUT_SET_TYPE",
      "MISSING_WORKING_SET",
      "SET_TYPES_NOT_ALLOWED_IN_BASIC_MODE",
      "TOO_LONG_WORKOUT_DAY_DURATION",
      "UPLOADED_IMAGE_NOT_OWNED",
    ],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["SYSTEM_WORKOUT_SET_TYPE_NOT_FOUND"],
  })
  @Post("workouts/plans")
  async create(@Body() createWorkoutPlanDto: CreateWorkoutPlanRequestDto) {
    const createdWorkoutPlan = await this.createWorkoutPlanUseCase.execute({
      name: createWorkoutPlanDto.name,
      mode: createWorkoutPlanDto.mode,
      workoutDays: createWorkoutPlanDto.workoutDays,
    })
    return { workoutPlan: WorkoutPlanPresenter.toHttp(createdWorkoutPlan) }
  }

  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: UpdateWorkoutPlanResponseDto })
  @HttpCode(HttpStatus.OK)
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses({
    400: [
      "DUPLICATED_WORKOUT_WEEK_DAY",
      "HTTP_ERROR",
      "INVALID_EXERCISE_IN_REST_DAY",
      "INVALID_EXERCISE_REPS_RANGE",
      "INVALID_WORKOUT_DAYS_QUANTITY",
      "INVALID_WORKOUT_SET_TYPE",
      "MISSING_WORKING_SET",
      "SET_TYPES_NOT_ALLOWED_IN_BASIC_MODE",
      "TOO_LONG_WORKOUT_DAY_DURATION",
      "UPLOADED_IMAGE_NOT_OWNED",
      "WORKOUT_PLAN_MODE_CHANGE_REQUIRES_ALL_DAYS",
    ],
    403: ["INCOMPLETE_ACCOUNT"],
    404: [
      "SYSTEM_WORKOUT_SET_TYPE_NOT_FOUND",
      "WORKOUT_DAY_NOT_FOUND",
      "WORKOUT_EXERCISE_NOT_FOUND",
      "WORKOUT_PLAN_NOT_FOUND",
    ],
  })
  @Put("workouts/plans/me/:workoutPlanId")
  async update(
    @Param() updateWorkoutPlanParamDto: UpdateWorkoutPlanRequestParamDto,
    @Body() updateWorkoutPlanDto: UpdateWorkoutPlanRequestDto,
  ) {
    const updatedWorkoutPlan = await this.updateWorkoutPlanUseCase.execute({
      workoutPlanId: updateWorkoutPlanParamDto.workoutPlanId,
      name: updateWorkoutPlanDto.name,
      mode: updateWorkoutPlanDto.mode,
      workoutDays: updateWorkoutPlanDto.workoutDays,
    })
    return { workoutPlan: WorkoutPlanPresenter.toHttp(updatedWorkoutPlan) }
  }

  @ApiOkResponse({ type: GetActiveWorkoutPlansResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses()
  @Get("workouts/plans/me/active")
  async getActive() {
    const activeWorkoutPlans = await this.getActiveWorkoutPlansUseCase.execute()
    return { workoutPlans: activeWorkoutPlans.map(WorkoutPlanPresenter.toHttp) }
  }

  @ApiOkResponse({ type: GetWorkoutPlansResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"] })
  @Get("workouts/plans/me")
  async getAll(@Query() getWorkoutPlansDto: GetWorkoutPlansRequestQueryDto) {
    const { items, pagination } = await this.getWorkoutPlansUseCase.execute(getWorkoutPlansDto)
    return { workoutPlans: items.map(WorkoutPlanPresenter.toHttp), pagination }
  }

  @ApiOkResponse({ type: GetWorkoutPlanResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 404: ["WORKOUT_PLAN_NOT_FOUND"] })
  @Get("workouts/plans/me/:workoutPlanId")
  async getOne(@Param() getWorkoutPlanDto: GetWorkoutPlanRequestParamDto) {
    const workoutPlan = await this.getWorkoutPlanUseCase.execute(getWorkoutPlanDto)
    return { workoutPlan: WorkoutPlanPresenter.toHttp(workoutPlan) }
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 404: ["WORKOUT_PLAN_NOT_FOUND"] })
  @Patch("workouts/plans/me/:workoutPlanId/activate")
  async activate(@Param() activateWorkoutPlanDto: ActivateWorkoutPlanRequestParamDto) {
    await this.activateWorkoutPlanUseCase.execute(activateWorkoutPlanDto)
  }

  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: GetWorkoutPlanDaysResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"], 404: ["WORKOUT_PLAN_NOT_FOUND"] })
  @Get("workouts/plans/me/:workoutPlanId/days")
  async getDays(@Param() getWorkoutPlanDaysDto: GetWorkoutPlanDaysRequestParamDto) {
    const workoutDays = await this.getWorkoutPlanDaysUseCase.execute(getWorkoutPlanDaysDto)
    const unitSystem = this.requestContext.getUnitSystem()

    return {
      unitSystem,
      workoutDays: workoutDays.map(workoutDay => WorkoutDayPresenter.toHttp(workoutDay, unitSystem)),
    }
  }

  @RequireTimezone()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: GetWorkoutPlanStreakResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses({
    400: ["HTTP_ERROR", "INVALID_WORKOUT_STREAK_PERIOD", "WORKOUT_STREAK_PERIOD_TOO_LONG"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["WORKOUT_PLAN_NOT_FOUND"],
  })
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
