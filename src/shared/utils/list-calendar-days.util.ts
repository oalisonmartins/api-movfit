import { tz } from "@date-fns/tz"
import { eachDayOfInterval } from "date-fns"

interface ListCalendarDaysInput {
  from: Date
  to: Date
}

export const listCalendarDays = ({ from, to }: ListCalendarDaysInput): Date[] =>
  eachDayOfInterval({ start: from, end: to }, { in: tz("UTC") }).map(day => new Date(day.getTime()))
