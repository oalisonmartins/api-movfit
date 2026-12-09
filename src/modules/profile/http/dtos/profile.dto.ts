import { UnitSystem } from "src/shared/enums/unit-system.enum"
import { ActivityLevel } from "../../domain/enums/activity-level.enum"
import { BiologicalSex } from "../../domain/enums/biological-sex.enum"
import { Goal } from "../../domain/enums/goal.enum"
import { SweatLevel } from "../../domain/enums/sweat-level.enum"
import { WeightChangePace } from "../../domain/enums/weight-change-pace.enum"

export class ProfileDto {
  id!: string
  goal!: Goal
  activityLevel!: ActivityLevel
  biologicalSex!: BiologicalSex
  birthDate!: Date
  currentWeight!: number
  height!: number
  targetWeight!: number | null
  unitSystem!: UnitSystem
  timezone!: string
  language!: string
  locale!: string
  bodyFatPercentage!: number | null
  sweatLevel!: SweatLevel | null
  weightChangePace!: WeightChangePace | null
  targetDate!: Date | null
  /** Quando a localização aproximada (usada só para o clima) foi enviada pela última vez; `null` sem localização. */
  locationUpdatedAt!: Date | null
}
