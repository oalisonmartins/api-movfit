import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"

export type WorkoutPlanHttpOutput = ReturnType<typeof WorkoutPlanPresenter.toHttp>

export class WorkoutPlanPresenter {
  static toHttp(workoutPlan: WorkoutPlan) {
    return {
      id: workoutPlan.id,
      name: workoutPlan.name,
      goal: workoutPlan.goal,
      mode: workoutPlan.mode,
      isActive: workoutPlan.isActive,
      createdAt: workoutPlan.createdAt,
    }
  }
}
