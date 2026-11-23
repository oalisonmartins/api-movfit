import type { ReproductiveStatus } from "../../enums/reproductive-status.enum"

export interface UpsertHealthProfileInput {
  userId: string
  reproductiveStatus: ReproductiveStatus
  pregnancyDueDate: Date | null
  hasDiabetes: boolean
  hasKidneyDisease: boolean
  fluidRestrictionInMl: number | null
  consentedAt: Date
}
