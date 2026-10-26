import { EmphasizedMuscle } from "generated/prisma/enums"

export class WorkoutExercise {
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
  createdAt: Date
  updatedAt: Date
}
