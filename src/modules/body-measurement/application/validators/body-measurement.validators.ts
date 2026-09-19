import { DuplicatedMeasuredMuscleError } from "../errors/duplicated-measured-muscle.error"
import type { BodyMeasurementInput } from "../types/create-body-measurement-log.type"

export const assertUniqueMeasuredMuscles = (measurements: BodyMeasurementInput[]): void => {
  const measuredMuscles = new Set(measurements.map(measurement => measurement.muscle))

  if (measuredMuscles.size !== measurements.length) {
    throw new DuplicatedMeasuredMuscleError()
  }
}

export const normalizeMeasurementDate = (date?: Date): Date => {
  const dateUTC = date ? new Date(date) : new Date()
  dateUTC.setUTCHours(0, 0, 0, 0)

  return dateUTC
}
