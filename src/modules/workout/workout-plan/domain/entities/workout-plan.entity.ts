import type { WorkoutGoal } from "src/modules/workout/workout-preference/domain/enums/workout-goal.enum";

export class WorkoutPlan {
  id: string;
  userId: string;
  name: string;
  goal: WorkoutGoal;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
