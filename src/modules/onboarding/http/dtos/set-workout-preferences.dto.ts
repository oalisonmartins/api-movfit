import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsOptional, Max, Min } from "class-validator";
import { WorkoutGoal } from "generated/prisma/enums";

import { WORKOUT_GOALS } from "../../../workout/workout-preference/domain/enums/workout-goal.enum";
import {
  SetWorkoutPreferencesInput,
  SetWorkoutPreferencesOutput,
} from "../../application/types/set-workout-preferences.type";
import { EMPHASIZED_MUSCLES, EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum";

export class SetWorkoutPreferencesRequestDto implements SetWorkoutPreferencesInput {
  @IsInt()
  @Min(1)
  @Max(7)
  readonly availableDaysPerWeek: number;

  @IsEnum(WORKOUT_GOALS)
  readonly goal: WorkoutGoal;

  @IsInt()
  @Min(1)
  @Max(86_400)
  readonly availableTimePerDayInSeconds: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2)
  @IsEnum(EMPHASIZED_MUSCLES, { each: true })
  readonly emphasizedMuscles?: EmphasizedMuscle[];
}

export class SetWorkoutPreferencesResponseDto implements SetWorkoutPreferencesOutput {
  readonly workoutPreferences: {
    readonly id: string;
    readonly workoutGoal: WorkoutGoal;
    readonly availableDaysPerWeek: number;
    readonly availableTimePerDayInSeconds: number;
    readonly emphasizedMuscles?: EmphasizedMuscle[];
  };
}
