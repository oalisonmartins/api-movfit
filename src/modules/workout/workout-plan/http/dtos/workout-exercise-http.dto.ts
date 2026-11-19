import { EmphasizedMuscle } from "generated/prisma/enums"
import { WorkoutPlannedSetHttpDto } from "./workout-planned-set-http.dto"

export class WorkoutExerciseHttpDto {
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
  /** Incremento de carga em kg (METRIC) ou lb (IMPERIAL). */
  weightIncrement: number
  sets: WorkoutPlannedSetHttpDto[]
}
