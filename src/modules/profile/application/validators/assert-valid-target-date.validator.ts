import { addYears } from "date-fns"
import { MAX_TARGET_DATE_IN_YEARS } from "../../domain/constants/target-date.constant"
import { InvalidTargetDateError } from "../errors/invalid-target-date.error"

interface AssertValidTargetDateInput {
  targetDate: Date | null | undefined
  today: Date
}

export function assertValidTargetDate({ targetDate, today }: AssertValidTargetDateInput): void {
  if (targetDate === null || targetDate === undefined) {
    return
  }

  if (
    targetDate.getTime() <= today.getTime() ||
    targetDate.getTime() > addYears(today, MAX_TARGET_DATE_IN_YEARS).getTime()
  ) {
    throw new InvalidTargetDateError()
  }
}
