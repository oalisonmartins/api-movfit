import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { toCentimeters } from "src/shared/utils/to-centimeters.util"
import type { CreateBodyMeasurementInput } from "../../domain/repositories/types/create-body-measurement-log.type"
import type { BodyMeasurementInput } from "../types/create-body-measurement-log.type"

export const toMetricBodyMeasurements = (
  measurements: BodyMeasurementInput[],
  unitSystem: UnitSystem,
): CreateBodyMeasurementInput[] =>
  measurements.map(({ site, value }) => ({ site, valueInCm: toCentimeters(value, unitSystem) }))
