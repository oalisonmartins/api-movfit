import type { CreateBodyMeasurementInput } from "../../domain/repositories/types/create-body-measurement-log.type"
import { DuplicatedMeasuredMuscleError } from "../errors/duplicated-measured-muscle.error"

export const assertUniqueMeasurementSites = (measurements: Pick<CreateBodyMeasurementInput, "site">[]): void => {
  const measuredSites = new Set(measurements.map(measurement => measurement.site))

  if (measuredSites.size !== measurements.length) {
    throw new DuplicatedMeasuredMuscleError()
  }
}
