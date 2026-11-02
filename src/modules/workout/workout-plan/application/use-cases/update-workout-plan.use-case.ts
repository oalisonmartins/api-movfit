import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { SystemWorkoutSetTypeNotFoundError } from "src/modules/workout/workout-set-type/application/errors/system-workout-set-type-not-found.error"
import { DEFAULT_WORKOUT_SET_TYPE_KEY } from "src/modules/workout/workout-set-type/domain/enums/workout-set-type-key.enum"
import { WorkoutSetTypeRepository } from "src/modules/workout/workout-set-type/domain/repositories/workout-set-type.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import type { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanPresenter } from "../../http/presenters/workout-plan.presenter"
import { WorkoutDayNotFoundError } from "../errors/workout-day-not-found.error"
import { WorkoutExerciseNotFoundError } from "../errors/workout-exercise-not-found.error"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import type {
  UpdateWorkoutDayInput,
  UpdateWorkoutPlanInput,
  UpdateWorkoutPlanOutput,
} from "../types/update-workout-plan.type"
import { buildWorkoutExerciseRepositoryInput } from "../utils/build-workout-exercise-repository-input.util"
import { collectWorkoutSetTypeIds } from "../utils/collect-workout-set-type-ids.util"
import { assertNoExercisesOnRestDay } from "../validators/assert-no-exercises-on-rest-day.validator"
import { assertTrainingDaysWithinAvailability } from "../validators/assert-training-days-within-availability.validator"
import { assertUniqueWeekDays } from "../validators/assert-unique-week-days.validator"
import { assertValidRepsRange } from "../validators/assert-valid-reps-range.validator"
import { assertWorkoutDaysDurationWithinAvailability } from "../validators/assert-workout-days-duration-within-availability.validator"

interface WorkoutPlanChangesInput {
  workoutPlan: WorkoutPlan
  workoutDays: UpdateWorkoutDayInput[]
}

@Injectable()
export class UpdateWorkoutPlanUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly workoutSetTypeRepository: WorkoutSetTypeRepository,
    private readonly requestContext: RequestContextService,
    private readonly transactionService: TransactionRunner,
  ) {}

  async execute(input: UpdateWorkoutPlanInput): Promise<UpdateWorkoutPlanOutput> {
    const userId = this.requestContext.getUserId()

    const [workoutPlan, workoutPreferences, workoutSetTypes, defaultWorkoutSetType] = await Promise.all([
      this.workoutPlanRepository.findOneById(input.workoutPlanId, userId),
      this.workoutPreferenceRepository.findOne(userId),
      this.workoutSetTypeRepository.findAvailableByIds({
        workoutSetTypeIds: collectWorkoutSetTypeIds(input.workoutDays),
        userId,
      }),
      this.workoutSetTypeRepository.findSystemByKey(DEFAULT_WORKOUT_SET_TYPE_KEY),
    ])

    if (!workoutPlan) {
      throw new WorkoutPlanNotFoundError()
    }

    if (!workoutPreferences) {
      throw new IncompleteAccountError()
    }

    if (!defaultWorkoutSetType) {
      throw new SystemWorkoutSetTypeNotFoundError()
    }

    assertUniqueWeekDays(input.workoutDays)
    assertTrainingDaysWithinAvailability({
      workoutDays: input.workoutDays,
      availableDaysPerWeek: workoutPreferences.availableDaysPerWeek,
    })
    assertWorkoutDaysDurationWithinAvailability({
      workoutDays: input.workoutDays,
      availableTimePerDayInSeconds: workoutPreferences.availableTimePerDayInSeconds,
    })
    assertNoExercisesOnRestDay(input.workoutDays)
    assertValidRepsRange(input.workoutDays)
    this.assertPlanStructure({ workoutPlan, workoutDays: input.workoutDays })

    const removedExerciseIds = this.findRemovedExerciseIds({ workoutPlan, workoutDays: input.workoutDays })
    const archivedExerciseIds = await this.workoutPlanRepository.findExerciseIdsWithPerformedSets(removedExerciseIds)
    const deletedExerciseIds = removedExerciseIds.filter(exerciseId => !archivedExerciseIds.includes(exerciseId))

    const updatedWorkoutPlan = await this.transactionService.run(() =>
      this.workoutPlanRepository.update({
        workoutPlanId: workoutPlan.id,
        userId,
        name: input.name,
        archivedExerciseIds,
        deletedExerciseIds,
        workoutDays: input.workoutDays.map(workoutDay => ({
          id: workoutDay.id,
          name: workoutDay.name,
          isRest: workoutDay.isRest,
          estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
          coverImageUrl: workoutDay.coverImageUrl,
          exercises: workoutDay.exercises.map(exercise => ({
            id: exercise.id,
            ...buildWorkoutExerciseRepositoryInput({
              exercise,
              workoutSetTypes,
              defaultWorkoutSetTypeId: defaultWorkoutSetType.id,
            }),
          })),
        })),
      }),
    )

    return {
      workoutPlan: WorkoutPlanPresenter.toHttp({ workoutPlan: updatedWorkoutPlan }),
    }
  }

  private assertPlanStructure({ workoutPlan, workoutDays }: WorkoutPlanChangesInput): void {
    const receivedExerciseIds = new Set<string>()

    for (const workoutDay of workoutDays) {
      const storedWorkoutDay = workoutPlan.workoutDays.find(
        currentDay => currentDay.id === workoutDay.id && currentDay.weekDay === workoutDay.weekDay,
      )

      if (!storedWorkoutDay) {
        throw new WorkoutDayNotFoundError()
      }

      for (const exercise of workoutDay.exercises) {
        if (!exercise.id) continue

        const belongsToDay = storedWorkoutDay.exercises.some(storedExercise => storedExercise.id === exercise.id)

        if (!belongsToDay || receivedExerciseIds.has(exercise.id)) {
          throw new WorkoutExerciseNotFoundError()
        }

        receivedExerciseIds.add(exercise.id)
      }
    }
  }

  private findRemovedExerciseIds({ workoutPlan, workoutDays }: WorkoutPlanChangesInput): string[] {
    const receivedWorkoutDayIds = new Set(workoutDays.map(workoutDay => workoutDay.id))
    const receivedExerciseIds = new Set(
      workoutDays.flatMap(workoutDay => workoutDay.exercises.flatMap(exercise => (exercise.id ? [exercise.id] : []))),
    )

    return workoutPlan.workoutDays
      .filter(storedWorkoutDay => receivedWorkoutDayIds.has(storedWorkoutDay.id))
      .flatMap(storedWorkoutDay => storedWorkoutDay.exercises)
      .filter(storedExercise => !receivedExerciseIds.has(storedExercise.id))
      .map(storedExercise => storedExercise.id)
  }
}
