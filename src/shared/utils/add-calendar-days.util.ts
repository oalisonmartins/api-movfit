import { tz } from "@date-fns/tz"
import { addDays } from "date-fns"

interface AddCalendarDaysInput {
  day: Date
  amount: number
}

export const addCalendarDays = ({ day, amount }: AddCalendarDaysInput): Date =>
  new Date(addDays(day, amount, { in: tz("UTC") }).getTime())
