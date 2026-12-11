import { toCentimeters } from "src/shared/utils/to-centimeters.util"
import { toKilograms } from "src/shared/utils/to-kilograms.util"
import type { CreateProfileInput as CreateProfileRepositoryInput } from "../../domain/repositories/types/create-profile.type"
import type { CreateProfileInput } from "../types/create-profile.type"

export function toMetricProfile({
  height,
  currentWeight,
  targetWeight,
  ...profile
}: CreateProfileInput): CreateProfileRepositoryInput {
  return {
    ...profile,
    heightInCm: Math.round(toCentimeters(height, profile.unitSystem)),
    currentWeightInKg: toKilograms(currentWeight, profile.unitSystem),
    targetWeightInKg: targetWeight === undefined ? undefined : toKilograms(targetWeight, profile.unitSystem),
  }
}
