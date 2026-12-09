import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse, ApiOperation } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { RequestContextService } from "src/shared/context/request-context.service"
import { CompleteWorkoutSessionUseCase } from "../application/use-cases/complete-workout-session.use-case"
import { GetWorkoutSessionUseCase } from "../application/use-cases/get-workout-session.use-case"
import { GetWorkoutSessionsUseCase } from "../application/use-cases/get-workout-sessions.use-case"
import { CompleteWorkoutSessionRequestDto } from "./dtos/complete-workout-session.dto"
import { CompletedWorkoutSessionResponseDto } from "./dtos/completed-workout-session-http.dto"
import {
  GetWorkoutSessionRequestParamDto,
  GetWorkoutSessionsRequestQueryDto,
  GetWorkoutSessionsResponseDto,
} from "./dtos/get-workout-sessions.dto"
import { CompletedWorkoutSessionPresenter } from "./presenters/completed-workout-session.presenter"

@Controller()
export class WorkoutSessionController {
  constructor(
    private readonly completeWorkoutSessionUseCase: CompleteWorkoutSessionUseCase,
    private readonly getWorkoutSessionsUseCase: GetWorkoutSessionsUseCase,
    private readonly getWorkoutSessionUseCase: GetWorkoutSessionUseCase,
    private readonly requestContext: RequestContextService,
  ) {}

  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @Throttle({ heavy: { ttl: 60000, limit: 30 } })
  @ApiOperation({
    summary: "Registra uma sessão de treino concluída",
    description:
      "Envia a sessão com as séries feitas. Com clientId, reenviar a mesma sessão devolve a já registrada em vez de duplicar. As sessões alimentam a sequência (streak) do plano.",
  })
  @ApiCreatedResponse({ type: CompletedWorkoutSessionResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @ApiErrorResponses({
    400: [
      "EMPTY_WORKOUT_SESSION",
      "HTTP_ERROR",
      "INVALID_WORKOUT_SESSION_EXERCISE",
      "INVALID_WORKOUT_SESSION_PERIOD",
      "INVALID_WORKOUT_SET_TYPE",
    ],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["WORKOUT_DAY_NOT_FOUND"],
  })
  @Post("workouts/sessions")
  async complete(@Body() requestDto: CompleteWorkoutSessionRequestDto): Promise<CompletedWorkoutSessionResponseDto> {
    const workoutSession = await this.completeWorkoutSessionUseCase.execute({
      clientId: requestDto.clientId,
      workoutDayId: requestDto.workoutDayId,
      startedAt: requestDto.startedAt,
      completedAt: requestDto.completedAt,
      totalRestedTimeInSeconds: requestDto.totalRestedTimeInSeconds ?? 0,
      exercises: requestDto.exercises.map(exercise => ({
        workoutExerciseId: exercise.workoutExerciseId,
        sets: exercise.sets.map(workoutSet => ({
          typeId: workoutSet.typeId,
          isPlanned: workoutSet.isPlanned,
          reps: workoutSet.reps ?? null,
          weight: workoutSet.weight ?? null,
          repsInReserve: workoutSet.repsInReserve ?? null,
          notes: workoutSet.notes ?? null,
          completedAt: workoutSet.completedAt ?? null,
        })),
      })),
    })
    const unitSystem = this.requestContext.getUnitSystem()

    return { unitSystem, workoutSession: CompletedWorkoutSessionPresenter.toHttp(workoutSession, unitSystem) }
  }

  @RequireTimezone()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOperation({ summary: "Lista as sessões de treino concluídas no período, da mais recente para a mais antiga" })
  @ApiOkResponse({ type: GetWorkoutSessionsResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR", "INVALID_WORKOUT_SESSIONS_RANGE"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("workouts/sessions/me")
  async getMany(@Query() queryDto: GetWorkoutSessionsRequestQueryDto): Promise<GetWorkoutSessionsResponseDto> {
    const workoutSessions = await this.getWorkoutSessionsUseCase.execute({ from: queryDto.from, to: queryDto.to })
    const unitSystem = this.requestContext.getUnitSystem()

    return {
      unitSystem,
      workoutSessions: workoutSessions.map(workoutSession =>
        CompletedWorkoutSessionPresenter.toHttp(workoutSession, unitSystem),
      ),
    }
  }

  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: CompletedWorkoutSessionResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"], 404: ["WORKOUT_SESSION_NOT_FOUND"] })
  @Get("workouts/sessions/me/:workoutSessionId")
  async getOne(@Param() paramDto: GetWorkoutSessionRequestParamDto): Promise<CompletedWorkoutSessionResponseDto> {
    const workoutSession = await this.getWorkoutSessionUseCase.execute({ workoutSessionId: paramDto.workoutSessionId })
    const unitSystem = this.requestContext.getUnitSystem()

    return { unitSystem, workoutSession: CompletedWorkoutSessionPresenter.toHttp(workoutSession, unitSystem) }
  }
}
