import { DietType } from "../enums/diet-type.enum"

export class DietPreference {
  id!: string
  userId!: string
  dietType!: DietType
  allergies!: string[]
  restrictions!: string[]
  mealsPerDay!: number
  createdAt!: Date
  updatedAt!: Date
}
