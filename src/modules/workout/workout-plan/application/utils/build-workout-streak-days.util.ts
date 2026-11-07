import { tz } from "@date-fns/tz"
import { getISODay } from "date-fns"
import { WorkoutDay } from "src/modules/workout/domain/entities/workout-day.entity"
import { listCalendarDays } from "src/shared/utils/list-calendar-days.util"
import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"
import { WEEK_DAYS } from "../../domain/enums/week-day.enum"
import { WorkoutStreakDayStatus } from "../../domain/enums/workout-streak-day-status.enum"
import { WorkoutStreakDay } from "../types/workout-plan-streak.type"

interface BuildWorkoutStreakDaysInput {
  from: Date
  to: Date
  today: Date
  timezone: string
  workoutDays: WorkoutDay[]
  completedAtDates: Date[]
}

interface ResolveStatusInput {
  isTrainingDay: boolean
  isCompleted: boolean
  isPastDay: boolean
}

const resolveStatus = ({ isTrainingDay, isCompleted, isPastDay }: ResolveStatusInput): WorkoutStreakDayStatus => {
  if (!isTrainingDay) {
    return "REST"
  }

  if (isCompleted) {
    return "COMPLETED"
  }

  return isPastDay ? "MISSED" : "PENDING"
}

export const buildWorkoutStreakDays = ({
  from,
  to,
  today,
  timezone,
  workoutDays,
  completedAtDates,
}: BuildWorkoutStreakDaysInput): WorkoutStreakDay[] => {
  const trainingWeekDays = new Set(workoutDays.filter(workoutDay => !workoutDay.isRest).map(({ weekDay }) => weekDay))

  const completedCalendarDays = new Set(
    completedAtDates.map(date => toCalendarDayInTimezone({ date, timezone }).getTime()),
  )

  return listCalendarDays({ from, to }).map(date => {
    const weekDay = WEEK_DAYS[getISODay(date, { in: tz("UTC") }) - 1]

    const status = resolveStatus({
      isTrainingDay: trainingWeekDays.has(weekDay),
      isCompleted: completedCalendarDays.has(date.getTime()),
      isPastDay: date.getTime() < today.getTime(),
    })

    return { date, weekDay, status }
  })
}
