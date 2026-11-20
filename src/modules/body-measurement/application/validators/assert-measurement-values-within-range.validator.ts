import type { CreateBodyMeasurementInput } from "../../domain/repositories/types/create-body-measurement-log.type"
import { MeasurementValueOutOfRangeError } from "../errors/measurement-value-out-of-range.error"

const MIN_MEASUREMENT_IN_CM = 1
const MAX_MEASUREMENT_IN_CM = 300

export const assertMeasurementValuesWithinRange = (measurements: CreateBodyMeasurementInput[]): void => {
  const hasValueOutOfRange = measurements.some(
    ({ valueInCm }) => valueInCm < MIN_MEASUREMENT_IN_CM || valueInCm > MAX_MEASUREMENT_IN_CM,
  )

  if (hasValueOutOfRange) {
    throw new MeasurementValueOutOfRangeError()
  }
}
