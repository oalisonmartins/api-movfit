import { DietGenerationType, DietGoal } from 'generated/prisma/enums'

export type DietPreferences = {
  id: string
  goal: DietGoal
  generationType: DietGenerationType
  createdAt: Date
  updatedAt: Date
}
