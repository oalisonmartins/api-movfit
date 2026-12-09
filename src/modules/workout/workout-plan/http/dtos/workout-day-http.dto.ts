import { WeekDay } from "../../domain/enums/week-day.enum"
import { WorkoutDayHttpOutput } from "../presenters/workout-day.presenter"
import { WorkoutExerciseHttpDto } from "./workout-exercise-http.dto"

export class WorkoutDayHttpDto implements WorkoutDayHttpOutput {
  id!: string
  name!: string
  isRest!: boolean
  estimatedDurationInSeconds!: number
  coverImageUrl!: string | null
  weekDay!: WeekDay
  exercises!: WorkoutExerciseHttpDto[]
}
