import { tz } from "@date-fns/tz"
import { getISODay } from "date-fns"
import { WEEK_DAYS, type WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"

interface IsPlannedTrainingDayInput {
  /** Dia de calendário (meia-noite UTC). */
  date: Date
  availableWeekDays: WeekDay[]
}

/** O dia da semana de `date` está entre os dias escolhidos para treinar. */
export const isPlannedTrainingDay = ({ date, availableWeekDays }: IsPlannedTrainingDayInput): boolean =>
  availableWeekDays.includes(WEEK_DAYS[getISODay(date, { in: tz("UTC") }) - 1])
