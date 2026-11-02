import { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import { WeekDay } from "../../domain/enums/week-day.enum"
import { HttpOutput } from "../presenters/workout-plan.presenter"

export class WorkoutPlanHttpDto implements HttpOutput {
  id: string
  name: string
  goal: Goal
  workoutDays: {
    id: string
    name: string
    isRest: boolean
    estimatedDurationInSeconds: number
    coverImageUrl: string | null
    weekDay: WeekDay
    exercises: {
      id: string
      name: string
      order: number
      primaryMuscle: EmphasizedMuscle | null
      isBodyweight: boolean
      targetSets: number
      minReps: number
      maxReps: number
      targetRepsInReserve: number | null
      restTimeInSeconds: number
      weightIncrementInKg: number
      sets: {
        order: number
        typeId: string
      }[]
    }[]
  }[]
}
