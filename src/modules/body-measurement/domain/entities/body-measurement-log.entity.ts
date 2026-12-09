import { BodyMeasurementEntry } from "./body-measurement-entry.entity"

export class BodyMeasurementLog {
  id!: string
  date!: Date
  userId!: string
  bodyMeasurementEntries!: BodyMeasurementEntry[]
  createdAt!: Date
  updatedAt!: Date
}
