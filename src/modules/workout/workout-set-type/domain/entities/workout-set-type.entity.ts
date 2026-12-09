import type { WorkoutSetTypeKey } from "../enums/workout-set-type-key.enum"

export class WorkoutSetType {
  id!: string
  key!: WorkoutSetTypeKey | null
  name!: string
  isWorkingSet!: boolean
  userId!: string | null
  archivedAt!: Date | null
  createdAt!: Date
  updatedAt!: Date
}
