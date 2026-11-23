import { differenceInDays } from "date-fns"
import {
  DAYS_AFTER_ACCEPTANCE,
  DAYS_AFTER_REJECTION,
  DAYS_BETWEEN_SUGGESTIONS,
} from "src/modules/macro-target/domain/constants/calibration.constant"
import type { MacroTargetSuggestion } from "src/modules/macro-target/domain/entities/macro-target-suggestion.entity"

/** Uma sugestão por semana, no máximo, e uma pausa maior depois de uma resposta (mais longa após recusa). */
export const isDueForSuggestion = (latest: MacroTargetSuggestion | null, now: Date): boolean => {
  if (latest === null) return true
  if (latest.status === "PENDING") return false
  if (differenceInDays(now, latest.createdAt) < DAYS_BETWEEN_SUGGESTIONS) return false

  if (latest.respondedAt === null) return true

  const daysSinceResponse = differenceInDays(now, latest.respondedAt)

  if (latest.status === "REJECTED") return daysSinceResponse >= DAYS_AFTER_REJECTION
  if (latest.status === "ACCEPTED") return daysSinceResponse >= DAYS_AFTER_ACCEPTANCE

  return true
}
