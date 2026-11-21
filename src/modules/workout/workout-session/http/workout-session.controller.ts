import { Body, Controller, HttpCode, HttpStatus, Post, UseInterceptors } from "@nestjs/common"
import { ApiBadRequestResponse, ApiCreatedResponse, ApiNotFoundResponse, ApiOperation } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { RequestContextService } from "src/shared/context/request-context.service"
import { CompleteWorkoutSessionUseCase } from "../application/use-cases/complete-workout-session.use-case"
import { CompleteWorkoutSessionRequestDto } from "./dtos/complete-workout-session.dto"
import { CompletedWorkoutSessionResponseDto } from "./dtos/completed-workout-session-http.dto"
import { CompletedWorkoutSessionPresenter } from "./presenters/completed-workout-session.presenter"

@Controller()
export class WorkoutSessionController {
  constructor(
    private readonly completeWorkoutSessionUseCase: CompleteWorkoutSessionUseCase,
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
  @ApiBadRequestResponse({
    description:
      "INVALID_WORKOUT_SESSION_PERIOD, EMPTY_WORKOUT_SESSION, INVALID_WORKOUT_SESSION_EXERCISE ou INVALID_WORKOUT_SET_TYPE",
  })
  @ApiNotFoundResponse({ description: "WORKOUT_DAY_NOT_FOUND" })
  @HttpCode(HttpStatus.CREATED)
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
}
