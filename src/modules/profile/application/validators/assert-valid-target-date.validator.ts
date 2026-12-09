import { addYears } from "date-fns"
import { InvalidTargetDateError } from "../errors/invalid-target-date.error"

const MAX_TARGET_DATE_IN_YEARS = 2

interface AssertValidTargetDateInput {
  targetDate: Date | null | undefined
  today: Date
}

export const assertValidTargetDate = ({ targetDate, today }: AssertValidTargetDateInput): void => {
  if (targetDate === null || targetDate === undefined) return

  if (
    targetDate.getTime() <= today.getTime() ||
    targetDate.getTime() > addYears(today, MAX_TARGET_DATE_IN_YEARS).getTime()
  ) {
    throw new InvalidTargetDateError()
  }
}
