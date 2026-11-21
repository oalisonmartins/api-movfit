import { WEEK_DAYS, type WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"

export const sortWeekDays = (weekDays: WeekDay[]): WeekDay[] =>
  [...weekDays].sort(
    (firstWeekDay, secondWeekDay) => WEEK_DAYS.indexOf(firstWeekDay) - WEEK_DAYS.indexOf(secondWeekDay),
  )
