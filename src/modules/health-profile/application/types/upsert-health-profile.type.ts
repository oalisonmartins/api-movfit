import type { ReproductiveStatus } from "../../domain/enums/reproductive-status.enum"

export interface UpsertHealthProfileUseCaseInput {
  hasConsented: boolean
  reproductiveStatus: ReproductiveStatus
  pregnancyDueDate?: Date | null
  hasDiabetes: boolean
  hasKidneyDisease: boolean
  fluidRestriction?: number | null
}
