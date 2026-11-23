import type { BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"

const MIN_PLAUSIBLE_BODY_FAT_PERCENTAGE = 3
const MAX_PLAUSIBLE_BODY_FAT_PERCENTAGE = 60

interface EstimateBodyFatPercentageInput {
  biologicalSex: BiologicalSex
  heightInCm: number
  neckInCm: number | null
  waistInCm: number | null
  hipsInCm: number | null
}

/**
 * Estima o % de gordura pelas circunferências (método da Marinha americana, em cm). Homens usam cintura e pescoço;
 * mulheres, cintura, quadril e pescoço. Sem as medidas ou com resultado fora de uma faixa plausível, devolve `null`.
 */
export const estimateBodyFatPercentage = ({
  biologicalSex,
  heightInCm,
  neckInCm,
  waistInCm,
  hipsInCm,
}: EstimateBodyFatPercentageInput): number | null => {
  if (neckInCm === null || waistInCm === null) {
    return null
  }

  let estimate: number

  if (biologicalSex === "MALE") {
    if (waistInCm <= neckInCm) return null

    estimate = 495 / (1.0324 - 0.19077 * Math.log10(waistInCm - neckInCm) + 0.15456 * Math.log10(heightInCm)) - 450
  } else {
    if (hipsInCm === null || waistInCm + hipsInCm <= neckInCm) return null

    estimate =
      495 / (1.29579 - 0.35004 * Math.log10(waistInCm + hipsInCm - neckInCm) + 0.221 * Math.log10(heightInCm)) - 450
  }

  if (
    !Number.isFinite(estimate) ||
    estimate < MIN_PLAUSIBLE_BODY_FAT_PERCENTAGE ||
    estimate > MAX_PLAUSIBLE_BODY_FAT_PERCENTAGE
  ) {
    return null
  }

  return Math.round(estimate * 10) / 10
}
