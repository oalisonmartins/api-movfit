import { ApiProperty } from "@nestjs/swagger"
import { WORKOUT_SET_TYPE_KEYS, type WorkoutSetTypeKey } from "../../domain/enums/workout-set-type-key.enum"
import type { WorkoutSetTypeHttpOutput } from "../presenters/workout-set-type.presenter"

export class WorkoutSetTypeHttpDto implements WorkoutSetTypeHttpOutput {
  id!: string

  @ApiProperty({ enum: WORKOUT_SET_TYPE_KEYS, nullable: true })
  key!: WorkoutSetTypeKey | null

  name!: string
  isWorkingSet!: boolean
  isCustom!: boolean
}
