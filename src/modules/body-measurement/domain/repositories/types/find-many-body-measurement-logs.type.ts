import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"

export interface FindManyBodyMeasurementLogsByUserIdInput {
  userId: string
  sites?: BodyMeasurementSite[]
  range?: {
    from?: Date
    to?: Date
  }
}
