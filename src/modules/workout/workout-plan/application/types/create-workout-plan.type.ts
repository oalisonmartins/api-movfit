import type { WorkoutGoal } from "src/modules/workout/workout-preference/domain/enums/workout-goal.enum";

import type { WeekDay } from "../../domain/enums/week-day.enum";

export interface CreateWorkoutPlanInput {
  name: string;
  goal: WorkoutGoal;
  workoutDays: {
    name: string;
    isRest: boolean;
    estimatedDurationInSeconds: number;
    coverImageUrl?: string;
    weekDay: WeekDay;
    exercises: {
      name: string;
      order: number;
      reps: number;
      sets: number;
      restTimeInSeconds: number;
    }[];
  }[];
}

export interface CreateWorkoutPlanOutput {
  workoutPlan: {
    id: string;
    name: string;
    goal: WorkoutGoal;
    createdAt: Date;
    updatedAt: Date;
    workoutDays: {
      id: string;
      name: string;
      isRest: boolean;
      estimatedDurationInSeconds: number;
      coverImageUrl: string | null;
      weekDay: WeekDay;
      createdAt: Date;
      updatedAt: Date;
      exercises: {
        id: string;
        name: string;
        order: number;
        reps: number;
        sets: number;
        restTimeInSeconds: number;
        createdAt: Date;
        updatedAt: Date;
      }[];
    }[];
  };
}
