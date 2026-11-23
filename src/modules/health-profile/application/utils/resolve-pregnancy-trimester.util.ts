import { tz } from "@date-fns/tz"
import { differenceInCalendarDays } from "date-fns"
import type { PregnancyTrimester } from "../../domain/types/pregnancy-trimester.type"

const PREGNANCY_DURATION_IN_DAYS = 280
const SECOND_TRIMESTER_START_IN_DAYS = 14 * 7
const THIRD_TRIMESTER_START_IN_DAYS = 28 * 7

interface ResolvePregnancyTrimesterInput {
  dueDate: Date
  today: Date
}

/** Trimestre a partir da data prevista do parto (dias de calendário). Depois da data prevista, devolve `null`. */
export const resolvePregnancyTrimester = ({
  dueDate,
  today,
}: ResolvePregnancyTrimesterInput): PregnancyTrimester | null => {
  const daysUntilDueDate = differenceInCalendarDays(dueDate, today, { in: tz("UTC") })

  if (daysUntilDueDate < 0) {
    return null
  }

  const gestationalAgeInDays = Math.max(PREGNANCY_DURATION_IN_DAYS - daysUntilDueDate, 0)

  if (gestationalAgeInDays >= THIRD_TRIMESTER_START_IN_DAYS) return 3
  if (gestationalAgeInDays >= SECOND_TRIMESTER_START_IN_DAYS) return 2

  return 1
}
