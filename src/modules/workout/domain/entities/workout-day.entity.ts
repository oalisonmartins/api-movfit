import type { WeekDay } from "../../workout-plan/domain/enums/week-day.enum"
import { WorkoutExercise } from "./workout-exercise.entity"

export class WorkoutDay {
  id!: string
  name!: string
  isRest!: boolean
  estimatedDurationInSeconds!: number
  coverImageUrl!: string | null
  weekDay!: WeekDay
  createdAt!: Date
  updatedAt!: Date
  exercises!: WorkoutExercise[]
}
