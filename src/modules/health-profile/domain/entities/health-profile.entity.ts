import type { ReproductiveStatus } from "../enums/reproductive-status.enum"

/** Dados de saúde sensíveis (LGPD), guardados só com consentimento explícito. */
export class HealthProfile {
  id!: string
  userId!: string
  reproductiveStatus!: ReproductiveStatus
  pregnancyDueDate!: Date | null
  hasDiabetes!: boolean
  hasKidneyDisease!: boolean
  fluidRestrictionInMl!: number | null
  consentedAt!: Date
  createdAt!: Date
  updatedAt!: Date
}
