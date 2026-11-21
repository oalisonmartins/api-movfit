import { Injectable } from "@nestjs/common"
import { InvalidWorkoutSetTypeError } from "src/modules/workout/workout-plan/application/errors/invalid-workout-set-type.error"
import { WorkoutDayNotFoundError } from "src/modules/workout/workout-plan/application/errors/workout-day-not-found.error"
import {
  WORKOUT_SET_TYPE_KEYS,
  type WorkoutSetTypeKey,
} from "src/modules/workout/workout-set-type/domain/enums/workout-set-type-key.enum"
import { RequestContextService } from "src/shared/context/request-context.service"
import { toKilograms } from "src/shared/utils/to-kilograms.util"
import type { CompletedWorkoutSession } from "../../domain/entities/completed-workout-session.entity"
import { CompletedWorkoutSessionRepository } from "../../domain/repositories/completed-workout-session.repository"
import type { CreateCompletedWorkoutSessionSetInput } from "../../domain/repositories/types/completed-workout-session-repository.type"
import type {
  CompleteWorkoutSessionExerciseInput,
  CompleteWorkoutSessionInput,
} from "../types/complete-workout-session.type"
import { assertValidWorkoutSessionExercises } from "../validators/assert-valid-workout-session-exercises.validator"
import { assertValidWorkoutSessionPeriod } from "../validators/assert-valid-workout-session-period.validator"

const FIRST_SET_ORDER = 1

const isWorkoutSetTypeKey = (typeId: string): typeId is WorkoutSetTypeKey =>
  WORKOUT_SET_TYPE_KEYS.some(key => key === typeId)

interface ResolveSetTypeIdsInput {
  userId: string
  exercises: CompleteWorkoutSessionExerciseInput[]
}

@Injectable()
export class CompleteWorkoutSessionUseCase {
  constructor(
    private readonly completedWorkoutSessionRepository: CompletedWorkoutSessionRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CompleteWorkoutSessionInput): Promise<CompletedWorkoutSession> {
    const userId = this.requestContext.getUserId()
    const unitSystem = this.requestContext.getUnitSystem()

    if (input.clientId) {
      const syncedWorkoutSession = await this.completedWorkoutSessionRepository.findOneByClientId({
        userId,
        clientId: input.clientId,
      })

      if (syncedWorkoutSession) {
        return syncedWorkoutSession
      }
    }

    assertValidWorkoutSessionPeriod({ startedAt: input.startedAt, completedAt: input.completedAt })

    const target = await this.completedWorkoutSessionRepository.findTarget({
      userId,
      workoutDayId: input.workoutDayId,
    })

    if (!target) {
      throw new WorkoutDayNotFoundError()
    }

    assertValidWorkoutSessionExercises({
      exercises: input.exercises,
      workoutExerciseIds: target.workoutExerciseIds,
    })

    const setTypeIds = await this.resolveSetTypeIds({ userId, exercises: input.exercises })

    const sets = input.exercises.flatMap(exercise =>
      exercise.sets.map(
        (workoutSet, index): CreateCompletedWorkoutSessionSetInput => ({
          workoutExerciseId: exercise.workoutExerciseId,
          order: index + FIRST_SET_ORDER,
          typeId: setTypeIds.get(workoutSet.typeId) ?? workoutSet.typeId,
          isPlanned: workoutSet.isPlanned ?? true,
          reps: workoutSet.reps,
          weightInKg: workoutSet.weight === null ? null : toKilograms(workoutSet.weight, unitSystem),
          repsInReserve: workoutSet.repsInReserve,
          notes: workoutSet.notes?.trim() || null,
          completedAt: workoutSet.completedAt,
        }),
      ),
    )

    return this.completedWorkoutSessionRepository.create({
      userId,
      clientId: input.clientId ?? null,
      workoutDayId: target.workoutDayId,
      startedAt: input.startedAt,
      completedAt: input.completedAt,
      totalRestedTimeInSeconds: input.totalRestedTimeInSeconds,
      sets,
    })
  }

  private async resolveSetTypeIds({ userId, exercises }: ResolveSetTypeIdsInput): Promise<Map<string, string>> {
    const sentTypeIds = [...new Set(exercises.flatMap(exercise => exercise.sets.map(workoutSet => workoutSet.typeId)))]
    const keys = sentTypeIds.filter(isWorkoutSetTypeKey)
    const customIds = sentTypeIds.filter(typeId => !isWorkoutSetTypeKey(typeId))

    const setTypes = await this.completedWorkoutSessionRepository.findSetTypes({ userId, keys, customIds })

    const setTypeIds = new Map<string, string>()

    for (const setType of setTypes) {
      setTypeIds.set(setType.id, setType.id)

      if (setType.key) {
        setTypeIds.set(setType.key, setType.id)
      }
    }

    if (sentTypeIds.some(typeId => !setTypeIds.has(typeId))) {
      throw new InvalidWorkoutSetTypeError()
    }

    return setTypeIds
  }
}
