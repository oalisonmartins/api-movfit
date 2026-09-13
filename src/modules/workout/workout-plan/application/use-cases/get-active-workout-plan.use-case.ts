import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"

import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { GetActiveWorkoutPlanOutput } from "../types/get-active-workout-plan.types"

@Injectable()
export class GetActiveWorkoutPlanUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetActiveWorkoutPlanOutput> {
    const userId = this.requestContext.getUserId()

    const activeWorkoutPlan = await this.workoutPlanRepository.findActiveWithDays(userId)

    if (!activeWorkoutPlan) {
      return {
        workoutPlan: null,
      }
    }

    return {
      workoutPlan: {
        id: activeWorkoutPlan.id,
        name: activeWorkoutPlan.name,
        goal: activeWorkoutPlan.goal,
        createdAt: activeWorkoutPlan.createdAt,
        updatedAt: activeWorkoutPlan.updatedAt,
        workoutDays: activeWorkoutPlan.workoutDays.map(workoutDay => ({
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
            reps: exercise.reps,
            sets: exercise.sets,
            restTimeInSeconds: exercise.restTimeInSeconds,
            createdAt: exercise.createdAt,
            updatedAt: exercise.updatedAt,
          })),
        })),
      },
    }
  }
}
