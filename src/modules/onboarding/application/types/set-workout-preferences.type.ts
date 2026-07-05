import { EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum";
import { WorkoutGoal } from "../../domain/enums/workout-goal.enum";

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
