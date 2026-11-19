import { toCentimeters } from "src/shared/utils/to-centimeters.util"
import { toKilograms } from "src/shared/utils/to-kilograms.util"
import type { CreateProfileInput as CreateProfileRepositoryInput } from "../../domain/repositories/types/create-profile.type"
import type { CreateProfileInput } from "../types/create-profile.type"

/** Converte altura e pesos do sistema escolhido pelo usuário para as unidades persistidas (cm e kg). */
export const toMetricProfile = ({
  height,
  currentWeight,
  targetWeight,
  ...profile
}: CreateProfileInput): CreateProfileRepositoryInput => ({
  ...profile,
  // `height_in_cm` é inteiro: polegadas inteiras sempre voltam ao mesmo valor ao converter de volta.
  heightInCm: Math.round(toCentimeters(height, profile.unitSystem)),
  currentWeightInKg: toKilograms(currentWeight, profile.unitSystem),
  targetWeightInKg: targetWeight === undefined ? undefined : toKilograms(targetWeight, profile.unitSystem),
})
