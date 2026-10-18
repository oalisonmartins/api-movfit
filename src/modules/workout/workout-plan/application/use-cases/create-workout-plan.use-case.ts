import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { InvalidExerciseInRestDayError } from "../../../application/errors/invalid-exercise-in-rest-day.error"
import { InvalidWorkoutDaysQuantityError } from "../../../application/errors/invalid-workout-days-quantity.error"
import { TooLongWorkoutDayDurationError } from "../../../application/errors/too-long-workout-day-duration.error"
import { WeekDay } from "../../domain/enums/week-day.enum"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { CreateWorkoutPlanInput, CreateWorkoutPlanOutput } from "../types/create-workout-plan.type"

@Injectable()
export class CreateWorkoutPlanUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
    private readonly transactionService: TransactionRunner,
  ) {}

  async execute(input: CreateWorkoutPlanInput): Promise<CreateWorkoutPlanOutput> {
    const userId = this.requestContext.getUserId()

    const workoutPreferences = await this.workoutPreferenceRepository.findOne(userId)

    if (!workoutPreferences) {
      throw new IncompleteAccountError()
    }

    const restDays = input.workoutDays.filter(workoutDay => workoutDay.isRest)
    const workoutDays = input.workoutDays.filter(workoutDay => !workoutDay.isRest)

    const trainingDays = workoutDays.length - restDays.length

    if (trainingDays > workoutPreferences.availableDaysPerWeek || trainingDays > 7) {
      throw new InvalidWorkoutDaysQuantityError()
    }

    const trainingDurationByWeekDayInSeconds = input.workoutDays.reduce(
      (acc, current) => {
        acc[current.weekDay] += current.estimatedDurationInSeconds
        return acc
      },
      {} as Record<WeekDay, number>,
    )

    return await this.transactionService.run(async tx => {
      const activeWorkoutPlan = await this.workoutPlanRepository.findOne(userId, true)

      if (activeWorkoutPlan) {
        await tx.workoutPlan.update({
          where: { userId, id: activeWorkoutPlan.id },
          data: { isActive: false },
        })
      }

      await tx.profile.updateMany({
        where: { userId, goal: { not: input.goal } },
        data: { goal: input.goal },
      })

      for (const workoutDay of input.workoutDays) {
        const isTrainingDurationTooLong =
          trainingDurationByWeekDayInSeconds[workoutDay.weekDay] > workoutPreferences.availableTimePerDayInSeconds

        if (isTrainingDurationTooLong) {
          throw new TooLongWorkoutDayDurationError()
        }

        const isRestDayAndHasExercisesToDo =
          workoutDay.isRest && (workoutDay.exercises.length || workoutDay.estimatedDurationInSeconds > 0)

        if (isRestDayAndHasExercisesToDo) {
          throw new InvalidExerciseInRestDayError()
        }
      }

      const createdWorkoutPlan = await tx.workoutPlan.create({
        data: {
          userId,
          name: input.name,
          goal: input.goal,
          isActive: true,
          workoutDays: {
            create: input.workoutDays.map(day => ({
              name: day.name,
              weekDay: day.weekDay,
              estimatedDurationInSeconds: day.estimatedDurationInSeconds,
              coverImageUrl: day.coverImageUrl,
              isRest: day.isRest,
              exercises: {
                create: day.exercises.map(exercise => ({
                  name: exercise.name,
                  order: exercise.order,
                  primaryMuscle: exercise.primaryMuscle,
                  isBodyweight: exercise.isBodyweight,
                  targetSets: exercise.targetSets,
                  minReps: exercise.minReps,
                  maxReps: exercise.maxReps,
                  targetRepsInReserve: exercise.targetRepsInReserve,
                  restTimeInSeconds: exercise.restTimeInSeconds,
                  weightIncrementInKg: exercise.weightIncrementInKg,
                })),
              },
            })),
          },
        },
        include: {
          workoutDays: {
            include: {
              exercises: true,
            },
          },
        },
      })

      return {
        workoutPlan: {
          id: createdWorkoutPlan.id,
          name: createdWorkoutPlan.name,
          goal: createdWorkoutPlan.goal,
          createdAt: createdWorkoutPlan.createdAt,
          updatedAt: createdWorkoutPlan.updatedAt,
          workoutDays: createdWorkoutPlan.workoutDays.map(workoutDay => ({
            id: workoutDay.id,
            name: workoutDay.name,
            isRest: workoutDay.isRest,
            estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
            coverImageUrl: workoutDay.coverImageUrl,
            weekDay: workoutDay.weekDay,
            createdAt: workoutDay.createdAt,
            updatedAt: workoutDay.updatedAt,
            exercises: workoutDay.exercises.map(exercise => ({
              id: exercise.id,
              name: exercise.name,
              order: exercise.order,
              primaryMuscle: exercise.primaryMuscle,
              isBodyweight: exercise.isBodyweight,
              targetSets: exercise.targetSets,
              minReps: exercise.minReps,
              maxReps: exercise.maxReps,
              targetRepsInReserve: exercise.targetRepsInReserve,
              restTimeInSeconds: exercise.restTimeInSeconds,
              weightIncrementInKg: exercise.weightIncrementInKg,
              createdAt: exercise.createdAt,
              updatedAt: exercise.updatedAt,
            })),
          })),
        },
      }
    })
  }
}
