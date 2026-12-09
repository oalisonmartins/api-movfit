import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"

export class BodyMeasurementEntry {
  id!: string
  site!: BodyMeasurementSite
  valueInCm!: number
  userId!: string
  bodyMeasurementLogId!: string
  createdAt!: Date
  updatedAt!: Date
}
