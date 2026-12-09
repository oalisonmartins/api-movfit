import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { assertUploadedImageBelongsToUser } from "src/modules/upload/application/validators/assert-uploaded-image-belongs-to-user.validator"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { SystemWorkoutSetTypeNotFoundError } from "src/modules/workout/workout-set-type/application/errors/system-workout-set-type-not-found.error"
import { DEFAULT_WORKOUT_SET_TYPE_KEY } from "src/modules/workout/workout-set-type/domain/enums/workout-set-type-key.enum"
import { WorkoutSetTypeRepository } from "src/modules/workout/workout-set-type/domain/repositories/workout-set-type.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import { WorkoutDayRepository } from "../../domain/repositories/workout-day.repository"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutDayNotFoundError } from "../errors/workout-day-not-found.error"
import { WorkoutExerciseNotFoundError } from "../errors/workout-exercise-not-found.error"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import type { UpdateWorkoutPlanInput } from "../types/update-workout-plan.type"
import { WorkoutPlanChangesInput } from "../types/workout-plan-changes.type"
import { buildWorkoutExerciseRepositoryInput } from "../utils/build-workout-exercise-repository-input.util"
import { collectWorkoutSetTypeIds } from "../utils/collect-workout-set-type-ids.util"
import { assertAllDaysSentOnModeChange } from "../validators/assert-all-days-sent-on-mode-change.validator"
import { assertExercisesMatchWorkoutPlanMode } from "../validators/assert-exercises-match-workout-plan-mode.validator"
import { assertNoExercisesOnRestDay } from "../validators/assert-no-exercises-on-rest-day.validator"
import { assertTrainingDaysWithinAvailability } from "../validators/assert-training-days-within-availability.validator"
import { assertUniqueWeekDays } from "../validators/assert-unique-week-days.validator"
import { assertValidRepsRange } from "../validators/assert-valid-reps-range.validator"
import { assertWorkoutDaysDurationWithinAvailability } from "../validators/assert-workout-days-duration-within-availability.validator"

const countTrainingDays = (workoutDays: { isRest: boolean }[]) =>
  workoutDays.filter(workoutDay => !workoutDay.isRest).length

@Injectable()
export class UpdateWorkoutPlanUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly workoutDayRepository: WorkoutDayRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly workoutSetTypeRepository: WorkoutSetTypeRepository,
    private readonly requestContext: RequestContextService,
    private readonly imageStorage: ImageStorage,
  ) {}

  async execute(input: UpdateWorkoutPlanInput): Promise<WorkoutPlan> {
    const userId = this.requestContext.getUserId()

    const [workoutPlan, workoutPreferences, workoutSetTypes, defaultWorkoutSetType] = await Promise.all([
      this.workoutPlanRepository.findOneById(userId, input.workoutPlanId),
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

    const mode = input.mode ?? workoutPlan.mode

    assertExercisesMatchWorkoutPlanMode({ mode, workoutDays: input.workoutDays })

    assertUniqueWeekDays(input.workoutDays)
    assertWorkoutDaysDurationWithinAvailability({
      workoutDays: input.workoutDays,
      availableTimePerDayInSeconds: workoutPreferences.availableTimePerDayInSeconds,
    })
    assertNoExercisesOnRestDay(input.workoutDays)
    assertValidRepsRange(input.workoutDays)
    const storedWorkoutDays = await this.workoutDayRepository.findManyByWorkoutPlanId({
      userId,
      workoutPlanId: workoutPlan.id,
    })

    this.assertPlanStructure({ storedWorkoutDays, workoutDays: input.workoutDays })

    const mergedWorkoutDays = storedWorkoutDays.map(
      storedDay => input.workoutDays.find(workoutDay => workoutDay.id === storedDay.id) ?? storedDay,
    )

    // A plan already above availability stays editable as long as its training-day count does not grow.
    if (countTrainingDays(mergedWorkoutDays) > countTrainingDays(storedWorkoutDays)) {
      assertTrainingDaysWithinAvailability({
        workoutDays: mergedWorkoutDays,
        availableDaysPerWeek: workoutPreferences.availableDaysPerWeek,
      })
    }

    for (const workoutDay of input.workoutDays) {
      assertUploadedImageBelongsToUser({
        imageUrl: workoutDay.coverImageUrl,
        userId,
        imageStorage: this.imageStorage,
        currentImageUrl: storedWorkoutDays.find(storedDay => storedDay.id === workoutDay.id)?.coverImageUrl,
      })
    }

    if (mode !== workoutPlan.mode) {
      assertAllDaysSentOnModeChange({
        storedWorkoutDayIds: storedWorkoutDays.map(workoutDay => workoutDay.id),
        receivedWorkoutDayIds: input.workoutDays.map(workoutDay => workoutDay.id),
      })
    }

    const removedExerciseIds = this.findRemovedExerciseIds({ storedWorkoutDays, workoutDays: input.workoutDays })
    const archivedExerciseIds = await this.workoutPlanRepository.findExerciseIdsWithPerformedSets(removedExerciseIds)
    const deletedExerciseIds = removedExerciseIds.filter(exerciseId => !archivedExerciseIds.includes(exerciseId))

    const updatedWorkoutPlan = await this.workoutPlanRepository.update({
      userId,
      archivedExerciseIds,
      deletedExerciseIds,
      workoutPlanId: workoutPlan.id,
      name: input.name,
      mode,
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
            unitSystem: this.requestContext.getUnitSystem(),
            isNewExercise: exercise.id === undefined,
          }),
        })),
      })),
    })

    return updatedWorkoutPlan
  }

  private assertPlanStructure({ storedWorkoutDays, workoutDays }: WorkoutPlanChangesInput): void {
    const receivedExerciseIds = new Set<string>()

    for (const workoutDay of workoutDays) {
      const storedWorkoutDay = storedWorkoutDays.find(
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

  private findRemovedExerciseIds({ storedWorkoutDays, workoutDays }: WorkoutPlanChangesInput): string[] {
    const receivedWorkoutDayIds = new Set(workoutDays.map(workoutDay => workoutDay.id))
    const receivedExerciseIds = new Set(
      workoutDays.flatMap(workoutDay => workoutDay.exercises.flatMap(exercise => (exercise.id ? [exercise.id] : []))),
    )

    return storedWorkoutDays
      .filter(storedWorkoutDay => receivedWorkoutDayIds.has(storedWorkoutDay.id))
      .flatMap(storedWorkoutDay => storedWorkoutDay.exercises)
      .filter(storedExercise => !receivedExerciseIds.has(storedExercise.id))
      .map(storedExercise => storedExercise.id)
  }
}
