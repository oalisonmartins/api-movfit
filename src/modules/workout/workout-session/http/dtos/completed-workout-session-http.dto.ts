import { ApiProperty } from "@nestjs/swagger"
import { UNIT_SYSTEMS, type UnitSystem } from "src/shared/enums/unit-system.enum"
import type { CompletedWorkoutSessionHttpOutput } from "../presenters/completed-workout-session.presenter"

export class CompletedWorkoutSessionSetHttpDto {
  id!: string

  @ApiProperty({ description: "Chave do tipo do sistema (ex.: NORMAL) ou id do tipo personalizado" })
  typeId!: string

  isPlanned!: boolean
  reps!: number | null

  @ApiProperty({ nullable: true, description: "Carga no sistema de unidades do perfil" })
  weight!: number | null

  repsInReserve!: number | null
  notes!: string | null
  completedAt!: Date | null
}

export class CompletedWorkoutSessionExerciseHttpDto {
  workoutExerciseId!: string
  name!: string
  isBodyweight!: boolean
  restTimeInSeconds!: number
  sets!: CompletedWorkoutSessionSetHttpDto[]
}

export class CompletedWorkoutSessionHttpDto implements CompletedWorkoutSessionHttpOutput {
  id!: string
  clientId!: string | null
  workoutPlanId!: string
  workoutDayId!: string
  name!: string
  startedAt!: Date
  completedAt!: Date
  totalRestedTimeInSeconds!: number
  exercises!: CompletedWorkoutSessionExerciseHttpDto[]
}

export class CompletedWorkoutSessionResponseDto {
  @ApiProperty({ enum: UNIT_SYSTEMS })
  unitSystem!: UnitSystem

  workoutSession!: CompletedWorkoutSessionHttpDto
}
