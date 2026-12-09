import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { assertUploadedImageBelongsToUser } from "src/modules/upload/application/validators/assert-uploaded-image-belongs-to-user.validator"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { SystemWorkoutSetTypeNotFoundError } from "src/modules/workout/workout-set-type/application/errors/system-workout-set-type-not-found.error"
import { DEFAULT_WORKOUT_SET_TYPE_KEY } from "src/modules/workout/workout-set-type/domain/enums/workout-set-type-key.enum"
import { WorkoutSetTypeRepository } from "src/modules/workout/workout-set-type/domain/repositories/workout-set-type.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import { DEFAULT_WORKOUT_PLAN_MODE } from "../../domain/enums/workout-plan-mode.enum"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { CreateWorkoutPlanInput } from "../types/create-workout-plan.type"
import { buildWorkoutExerciseRepositoryInput } from "../utils/build-workout-exercise-repository-input.util"
import { collectWorkoutSetTypeIds } from "../utils/collect-workout-set-type-ids.util"
import { assertExercisesMatchWorkoutPlanMode } from "../validators/assert-exercises-match-workout-plan-mode.validator"
import { assertNoExercisesOnRestDay } from "../validators/assert-no-exercises-on-rest-day.validator"
import { assertTrainingDaysWithinAvailability } from "../validators/assert-training-days-within-availability.validator"
import { assertUniqueWeekDays } from "../validators/assert-unique-week-days.validator"
import { assertValidRepsRange } from "../validators/assert-valid-reps-range.validator"
import { assertWorkoutDaysDurationWithinAvailability } from "../validators/assert-workout-days-duration-within-availability.validator"

@Injectable()
export class CreateWorkoutPlanUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly workoutSetTypeRepository: WorkoutSetTypeRepository,
    private readonly requestContext: RequestContextService,
    private readonly imageStorage: ImageStorage,
  ) {}

  async execute(input: CreateWorkoutPlanInput): Promise<WorkoutPlan> {
    const userId = this.requestContext.getUserId()
    const mode = input.mode ?? DEFAULT_WORKOUT_PLAN_MODE

    assertExercisesMatchWorkoutPlanMode({ mode, workoutDays: input.workoutDays })

    const [workoutPreferences, profile, workoutSetTypes, defaultWorkoutSetType] = await Promise.all([
      this.workoutPreferenceRepository.findOne(userId),
      this.profileRepository.findOne(userId),
      this.workoutSetTypeRepository.findAvailableByIds({
        workoutSetTypeIds: collectWorkoutSetTypeIds(input.workoutDays),
        userId,
      }),
      this.workoutSetTypeRepository.findSystemByKey(DEFAULT_WORKOUT_SET_TYPE_KEY),
    ])

    if (!workoutPreferences || !profile) {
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

    for (const workoutDay of input.workoutDays) {
      assertUploadedImageBelongsToUser({ imageUrl: workoutDay.coverImageUrl, userId, imageStorage: this.imageStorage })
    }

    const workoutDays = input.workoutDays.map(workoutDay => ({
      ...workoutDay,
      exercises: workoutDay.exercises.map(exercise =>
        buildWorkoutExerciseRepositoryInput({
          exercise,
          workoutSetTypes,
          defaultWorkoutSetTypeId: defaultWorkoutSetType.id,
          unitSystem: profile.unitSystem,
          isNewExercise: true,
        }),
      ),
    }))

    const createdWorkoutPlan = await this.workoutPlanRepository.create({
      userId,
      name: input.name,
      goal: profile.goal,
      mode,
      workoutDays,
    })

    return createdWorkoutPlan
  }
}
