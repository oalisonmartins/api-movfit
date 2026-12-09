import type { ReproductiveStatus } from "src/modules/health-profile/domain/enums/reproductive-status.enum"
import type { MacroTargetSettings } from "../../entities/macro-target-settings.entity"

export interface MacroTargetHealthContext {
  reproductiveStatus: ReproductiveStatus
  pregnancyDueDate: Date | null
  hasDiabetes: boolean
  hasKidneyDisease: boolean
}

export interface MacroTargetBodyMeasurements {
  neckInCm: number | null
  waistInCm: number | null
  abdomenInCm: number | null
  hipsInCm: number | null
}

export interface MacroTargetContext {
  healthProfile: MacroTargetHealthContext | null
  bodyMeasurements: MacroTargetBodyMeasurements
  dailySteps: { date: Date; steps: number }[]
  settings: MacroTargetSettings | null
}

export interface FindMacroTargetContextInput {
  userId: string
  measurementsSince: Date
  stepsSince: Date
}
