import type { WorkoutGoal } from "../../../workout/workout-preference/domain/enums/workout-goal.enum";
import type { EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum";

export type SetWorkoutPreferencesInput = {
  goal: WorkoutGoal;
  availableDaysPerWeek: number;
  availableTimePerDayInSeconds: number;
  emphasizedMuscles?: EmphasizedMuscle[];
};

export type SetWorkoutPreferencesOutput = {
  workoutPreferences: {
    id: string;
    workoutGoal: WorkoutGoal;
    availableDaysPerWeek: number;
    availableTimePerDayInSeconds: number;
    emphasizedMuscles?: EmphasizedMuscle[];
  };
};
