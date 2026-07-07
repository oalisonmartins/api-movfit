import type { WorkoutGoal } from "src/modules/workout/workout-preference/domain/enums/workout-goal.enum";

export interface GetActiveWorkoutPlanOutput {
  workoutPlan: {
    id: string;
    name: string;
    goal: WorkoutGoal;
    createdAt: Date;
    updatedAt: Date;
  } | null;
}
