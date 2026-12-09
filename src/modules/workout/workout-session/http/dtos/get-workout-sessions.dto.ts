import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsDate, IsOptional, IsUUID } from "class-validator"
import { UNIT_SYSTEMS, type UnitSystem } from "src/shared/enums/unit-system.enum"
import { CompletedWorkoutSessionHttpDto } from "./completed-workout-session-http.dto"

export class GetWorkoutSessionsRequestQueryDto {
  @ApiPropertyOptional({ example: "2026-11-01", description: "Dia inicial (yyyy-MM-dd); padrão: 90 dias antes de to" })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @ApiPropertyOptional({ example: "2026-11-20", description: "Dia final, inclusivo (yyyy-MM-dd); padrão: hoje" })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}

export class GetWorkoutSessionsResponseDto {
  @ApiProperty({ enum: UNIT_SYSTEMS })
  unitSystem!: UnitSystem

  workoutSessions!: CompletedWorkoutSessionHttpDto[]
}

export class GetWorkoutSessionRequestParamDto {
  @IsUUID()
  workoutSessionId!: string
}
