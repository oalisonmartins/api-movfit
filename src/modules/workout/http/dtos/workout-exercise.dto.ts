import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from "class-validator"
import { EmphasizedMuscle } from "generated/prisma/enums"
import { EMPHASIZED_MUSCLES } from "../../workout-preference/domain/enums/emphasized-muscle.enum"

export class WorkoutPlannedSetDto {
  @IsString()
  @IsNotEmpty()
  typeId!: string
}

export class WorkoutExerciseDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string

  @IsInt()
  @Min(0)
  order!: number

  @IsOptional()
  @IsEnum(EMPHASIZED_MUSCLES)
  primaryMuscle?: EmphasizedMuscle

  @IsOptional()
  @IsBoolean()
  isBodyweight?: boolean

  @ValidateIf((exercise: WorkoutExerciseDto) => !exercise.sets)
  @IsInt()
  @Min(1)
  targetSets?: number

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => WorkoutPlannedSetDto)
  sets?: WorkoutPlannedSetDto[]

  @IsInt()
  @Min(1)
  minReps!: number

  @IsInt()
  @Min(1)
  maxReps!: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  targetRepsInReserve?: number

  @IsInt()
  @Min(0)
  restTimeInSeconds!: number

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  weightIncrement?: number
}
