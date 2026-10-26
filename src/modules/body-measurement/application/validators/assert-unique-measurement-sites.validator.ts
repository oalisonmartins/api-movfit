import { DuplicatedMeasuredMuscleError } from "../errors/duplicated-measured-muscle.error"
import type { BodyMeasurementInput } from "../types/create-body-measurement-log.type"

export const assertUniqueMeasurementSites = (measurements: BodyMeasurementInput[]): void => {
  const measuredSites = new Set(measurements.map(measurement => measurement.site))

  if (measuredSites.size !== measurements.length) {
    throw new DuplicatedMeasuredMuscleError()
  }
}
