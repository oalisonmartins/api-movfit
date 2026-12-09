import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { LogDateInFutureError } from "../errors/log-date-in-future.error"

interface AssertLogDateNotInFutureInput {
  date: Date
  timezone: string
}

/** O dia (calendário) do registro não pode ser depois de hoje no fuso do usuário. */
export const assertLogDateNotInFuture = ({ date, timezone }: AssertLogDateNotInFutureInput): void => {
  if (date.getTime() > getTodayInTimezone(timezone).getTime()) {
    throw new LogDateInFutureError()
  }
}
