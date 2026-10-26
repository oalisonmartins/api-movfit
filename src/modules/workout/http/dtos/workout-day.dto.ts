import { Type } from "class-transformer"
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
} from "class-validator"
import { WeekDay } from "generated/prisma/enums"
import { WEEK_DAYS } from "../../workout-plan/domain/enums/week-day.enum"
import { WorkoutExerciseDto } from "./workout-exercise.dto"

export class WorkoutDayDto {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsBoolean()
  isRest: boolean

  @IsInt()
  @Min(0)
  estimatedDurationInSeconds: number

  @IsOptional()
  @IsString()
  coverImageUrl?: string

  @IsEnum(WEEK_DAYS)
  weekDay: WeekDay

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkoutExerciseDto)
  exercises: WorkoutExerciseDto[]
}
