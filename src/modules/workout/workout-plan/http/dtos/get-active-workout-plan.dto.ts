import type { WorkoutGoal } from "src/modules/workout/workout-preference/domain/enums/workout-goal.enum";

import type { GetActiveWorkoutPlanOutput } from "../../application/types/get-active-workout-plan.types";

export class GetActiveWorkoutPlanResponseDto implements GetActiveWorkoutPlanOutput {
  readonly workoutPlan: {
    readonly id: string;
    readonly name: string;
    readonly goal: WorkoutGoal;
    readonly createdAt: Date;
    readonly updatedAt: Date;
  } | null;
}
