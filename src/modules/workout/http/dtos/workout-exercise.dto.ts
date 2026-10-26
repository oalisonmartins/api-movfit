import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
} from "class-validator"
import { EmphasizedMuscle } from "generated/prisma/enums"
import { EMPHASIZED_MUSCLES } from "../../workout-preference/domain/enums/emphasized-muscle.enum"

export class WorkoutExerciseDto {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsInt()
  @Min(0)
  order: number

  @IsOptional()
  @IsEnum(EMPHASIZED_MUSCLES)
  primaryMuscle?: EmphasizedMuscle

  @IsOptional()
  @IsBoolean()
  isBodyweight?: boolean

  @IsInt()
  @Min(1)
  targetSets: number

  @IsInt()
  @Min(1)
  minReps: number

  @IsInt()
  @Min(1)
  maxReps: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  targetRepsInReserve?: number

  @IsInt()
  @Min(0)
  restTimeInSeconds: number

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  weightIncrementInKg?: number
}
