import type { EmphasizedMuscle } from "src/modules/onboarding/domain/enums/emphasized-muscle.enum";
import type { WorkoutGoal } from "src/modules/workout/workout-preference/domain/enums/workout-goal.enum";

export class WorkoutPreference {
  readonly id: string;
  readonly userId: string;
  readonly availableDaysPerWeek: number;
  readonly availableTimePerDayInSeconds: number;
  readonly emphasizedMuscles: EmphasizedMuscle[];
  readonly goal: WorkoutGoal;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
