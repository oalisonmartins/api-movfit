import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from "class-validator";
import { WORKOUT_GOALS, type WorkoutGoal } from "src/modules/workout/workout-preference/domain/enums/workout-goal.enum";

import { CreateWorkoutPlanInput, CreateWorkoutPlanOutput } from "../../application/types/create-workout-plan.type";
import { WEEK_DAYS, type WeekDay } from "../../domain/enums/week-day.enum";

class WorkoutDayDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @IsBoolean()
  readonly isRest: boolean;

  @IsInt()
  @Min(0)
  readonly estimatedDurationInSeconds: number;

  @IsOptional()
  @IsString()
  readonly coverImageUrl?: string;

  @IsEnum(WEEK_DAYS)
  readonly weekDay: WeekDay;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkoutExerciseDto)
  readonly exercises: WorkoutExerciseDto[];
}

class WorkoutExerciseDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @IsInt()
  @Min(0)
  readonly order: number;

  @IsInt()
  @Min(0)
  readonly reps: number;

  @IsInt()
  @Min(0)
  readonly sets: number;

  @IsInt()
  @Min(0)
  readonly restTimeInSeconds: number;
}

export class CreateWorkoutPlanRequestDto implements CreateWorkoutPlanInput {
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @IsEnum(WORKOUT_GOALS)
  readonly goal: WorkoutGoal;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkoutDayDto)
  readonly workoutDays: WorkoutDayDto[];
}

export class CreateWorkoutPlanResponseDto implements CreateWorkoutPlanOutput {
  readonly workoutPlan: {
    readonly id: string;
    readonly name: string;
    readonly goal: WorkoutGoal;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    readonly workoutDays: {
      readonly id: string;
      readonly name: string;
      readonly isRest: boolean;
      readonly estimatedDurationInSeconds: number;
      readonly coverImageUrl: string | null;
      readonly weekDay: WeekDay;
      readonly createdAt: Date;
      readonly updatedAt: Date;
      readonly exercises: {
        readonly id: string;
        readonly name: string;
        readonly order: number;
        readonly reps: number;
        readonly sets: number;
        readonly restTimeInSeconds: number;
        readonly createdAt: Date;
        readonly updatedAt: Date;
      }[];
    }[];
  };
}
