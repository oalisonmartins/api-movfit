import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"

export interface CreateBodyMeasurementInput {
  site: BodyMeasurementSite
  valueInCm: number
}

export interface CreateBodyMeasurementLogInput {
  userId: string
  date: Date
  measurements: CreateBodyMeasurementInput[]
}
