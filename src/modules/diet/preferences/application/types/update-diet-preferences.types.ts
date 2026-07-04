import { DietGenerationType, DietGoal } from 'generated/prisma/enums'

export type UpdateDietPreferencesInput = {
  goal?: DietGoal
  generationType?: DietGenerationType
}
