import { ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator"

const MAX_EXERCISES_PER_SESSION = 50
const MAX_SETS_PER_EXERCISE = 50
const ONE_DAY_IN_SECONDS = 86400

export class CompleteWorkoutSessionSetRequestDto {
  @ApiPropertyOptional({ description: "Chave do tipo do sistema (ex.: NORMAL) ou id do tipo personalizado" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  typeId!: string

  @IsOptional()
  @IsBoolean()
  isPlanned?: boolean

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  reps?: number | null

  @ApiPropertyOptional({ nullable: true, description: "Carga no sistema de unidades do perfil" })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2000)
  weight?: number | null

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  repsInReserve?: number | null

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string | null

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  completedAt?: Date | null
}

export class CompleteWorkoutSessionExerciseRequestDto {
  @IsUUID()
  workoutExerciseId!: string

  @IsArray()
  @ArrayMaxSize(MAX_SETS_PER_EXERCISE)
  @ValidateNested({ each: true })
  @Type(() => CompleteWorkoutSessionSetRequestDto)
  sets!: CompleteWorkoutSessionSetRequestDto[]
}

export class CompleteWorkoutSessionRequestDto {
  @ApiPropertyOptional({ description: "Id local da sessão no aparelho; reenviar o mesmo id não duplica a sessão" })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  clientId?: string

  @IsUUID()
  workoutDayId!: string

  @IsDate()
  @Type(() => Date)
  startedAt!: Date

  @IsDate()
  @Type(() => Date)
  completedAt!: Date

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(ONE_DAY_IN_SECONDS)
  totalRestedTimeInSeconds?: number

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_EXERCISES_PER_SESSION)
  @ValidateNested({ each: true })
  @Type(() => CompleteWorkoutSessionExerciseRequestDto)
  exercises!: CompleteWorkoutSessionExerciseRequestDto[]
}
