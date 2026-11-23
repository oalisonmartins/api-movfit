import { addYears } from "date-fns"
import { InvalidTargetDateError } from "../errors/invalid-target-date.error"

const MAX_TARGET_DATE_IN_YEARS = 2

interface AssertValidTargetDateInput {
  targetDate: Date | null | undefined
  today: Date
}

/** A data da meta de peso é um dia de calendário futuro, até 2 anos à frente. */
export const assertValidTargetDate = ({ targetDate, today }: AssertValidTargetDateInput): void => {
  if (targetDate === null || targetDate === undefined) return

  if (
    targetDate.getTime() <= today.getTime() ||
    targetDate.getTime() > addYears(today, MAX_TARGET_DATE_IN_YEARS).getTime()
  ) {
    throw new InvalidTargetDateError()
  }
}
