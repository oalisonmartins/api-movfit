import { tz } from "@date-fns/tz"
import { differenceInCalendarDays } from "date-fns"
import {
  PREGNANCY_DURATION_IN_DAYS,
  SECOND_TRIMESTER_START_IN_DAYS,
  THIRD_TRIMESTER_START_IN_DAYS,
} from "../../domain/constants/pregnancy-trimester.constant"
import type { PregnancyTrimester } from "../../domain/types/pregnancy-trimester.type"

interface ResolvePregnancyTrimesterInput {
  dueDate: Date
  today: Date
}

export function resolvePregnancyTrimester({
  dueDate,
  today,
}: ResolvePregnancyTrimesterInput): PregnancyTrimester | null {
  const daysUntilDueDate = differenceInCalendarDays(dueDate, today, {
    in: tz("UTC"),
  })

  if (daysUntilDueDate < 0) {
    return null
  }

  const gestationalAgeInDays = Math.max(PREGNANCY_DURATION_IN_DAYS - daysUntilDueDate, 0)

  if (gestationalAgeInDays >= THIRD_TRIMESTER_START_IN_DAYS) {
    return 3
  }

  if (gestationalAgeInDays >= SECOND_TRIMESTER_START_IN_DAYS) {
    return 2
  }

  return 1
}
